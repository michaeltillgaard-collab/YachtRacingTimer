import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DAY_MS = 24 * 60 * 60 * 1000;
const TRIAL_DAYS = 30;
const ADMIN_TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'license-store.json');

// Ephemeral in-memory fallback signing key if SESSION_SECRET is unset
const IN_MEMORY_SESSION_SECRET = crypto.randomBytes(32);

function getSigningKey(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return IN_MEMORY_SESSION_SECRET;
}

interface DeviceRecord {
  deviceId: string;
  trialStartedAt: number;
  trialEndsAt: number;
  activatedCodeId: string | null;
  activatedCodeMask: string | null;
  licensedAt: number | null;
  licensedUntil: number | null;
  lastSeenAt: number;
}

interface LicenseCodeRecord {
  id: string;
  code: string;
  label: string;
  durationDays: number | null;
  maxUses: number;
  usedByDevices: string[];
  revoked: boolean;
  createdAt: number;
}

interface LicenseStore {
  adminPasscodeHash: string | null;
  devices: Record<string, DeviceRecord>;
  codes: LicenseCodeRecord[];
}

function createEmptyStore(): LicenseStore {
  return {
    adminPasscodeHash: null,
    devices: {},
    codes: [],
  };
}

function loadStore(): LicenseStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return createEmptyStore();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LicenseStore>;
    return {
      adminPasscodeHash:
        typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
      devices:
        parsed.devices && typeof parsed.devices === 'object' ? parsed.devices : {},
      codes: Array.isArray(parsed.codes) ? parsed.codes : [],
    };
  } catch {
    return createEmptyStore();
  }
}

let store: LicenseStore = loadStore();

function saveStore(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = path.resolve(DATA_DIR, `license-store.${process.pid}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

// Simple sliding-window rate limiter per IP + route bucket
const rateBuckets = new Map<string, number[]>();

function isRateLimited(bucket: string, ip: string, maxRequests: number, windowMs: number): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return false;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isValidDeviceId(val: unknown): val is string {
  return typeof val === 'string' && /^[a-zA-Z0-9_-]{12,64}$/.test(val);
}

function signValue(payload: string): string {
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedValue(token: string): string | null {
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto
    .createHmac('sha256', getSigningKey())
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return payload;
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function setDeviceCookie(req: Request, res: Response, deviceId: string): void {
  const signed = signValue(deviceId);
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `rt_device=${encodeURIComponent(signed)}`,
    'Path=/',
    `Max-Age=${365 * 24 * 60 * 60}`,
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function verifyRequestOrigin(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'YachtRacingTimer') {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host;
    const expectedHost =
      (typeof req.headers['x-forwarded-host'] === 'string' &&
        req.headers['x-forwarded-host'].split(',')[0].trim()) ||
      req.headers.host;
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function maskCode(code: string): string {
  const clean = code.trim().toUpperCase();
  if (clean.length <= 4) return '••••';
  const tail = clean.slice(-4);
  return `YR-••••-${tail}`;
}

function generateLicenseCode(): string {
  const group = (len: number) => {
    let out = '';
    const bytes = crypto.randomBytes(len);
    for (let i = 0; i < len; i++) {
      out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return out;
  };
  return `YR-${group(4)}-${group(4)}`;
}

function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z0-9-]{4,32}$/.test(cleaned)) return null;
  return cleaned;
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(hexKey, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function getEnvAdminPasscode(): string | null {
  const val = process.env.ADMIN_PASSCODE?.trim();
  return val ? val : null;
}

function verifyAdminPasscode(input: string): boolean {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return constantTimeStringEqual(input, envPass);
  }
  if (store.adminPasscodeHash) {
    return verifyPasscodeHash(input, store.adminPasscodeHash);
  }
  return false;
}

function issueAdminToken(): string {
  const payloadObj = {
    role: 'admin',
    exp: Date.now() + ADMIN_TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  return signValue(encoded);
}

function verifyAdminToken(token: string): boolean {
  const verifiedPayload = verifySignedValue(token);
  if (!verifiedPayload) return false;
  try {
    const parsed = JSON.parse(
      Buffer.from(verifiedPayload, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session' });
    return;
  }
  next();
}

function resolveOrCreateDevice(req: Request, bodyDeviceId: unknown): DeviceRecord {
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies.rt_device;
  let deviceId: string | null = null;

  if (cookieToken) {
    const verified = verifySignedValue(cookieToken);
    if (verified && isValidDeviceId(verified) && store.devices[verified]) {
      deviceId = verified;
    }
  }

  if (!deviceId && isValidDeviceId(bodyDeviceId)) {
    deviceId = bodyDeviceId;
  }

  const now = Date.now();
  if (!deviceId) {
    deviceId = `yr_${crypto.randomUUID().replace(/-/g, '')}`;
  }

  let record = store.devices[deviceId];
  if (!record) {
    record = {
      deviceId,
      trialStartedAt: now,
      trialEndsAt: now + TRIAL_DAYS * DAY_MS,
      activatedCodeId: null,
      activatedCodeMask: null,
      licensedAt: null,
      licensedUntil: null,
      lastSeenAt: now,
    };
    store.devices[deviceId] = record;
    saveStore();
  } else {
    record.lastSeenAt = now;
  }

  return record;
}

function evaluateDeviceStatus(device: DeviceRecord, now: number) {
  let activeCodeRecord: LicenseCodeRecord | undefined;
  if (device.activatedCodeId) {
    activeCodeRecord = store.codes.find(
      (c) => c.id === device.activatedCodeId && !c.revoked
    );
  }

  const isLicensed =
    Boolean(activeCodeRecord) &&
    (device.licensedUntil === null || now < device.licensedUntil);

  if (isLicensed) {
    return {
      status: 'licensed' as const,
      deviceId: device.deviceId,
      trialEndsAt: device.trialEndsAt,
      trialDaysLeft: 0,
      licensedUntil: device.licensedUntil,
      codeHint: device.activatedCodeMask,
      serverTime: now,
    };
  }

  // If the code was revoked or expired, clear the active flag on status check
  if (device.activatedCodeId && !activeCodeRecord) {
    device.activatedCodeId = null;
    device.activatedCodeMask = null;
    device.licensedAt = null;
    device.licensedUntil = null;
    saveStore();
  }

  if (now < device.trialEndsAt) {
    const trialDaysLeft = Math.max(
      1,
      Math.ceil((device.trialEndsAt - now) / DAY_MS)
    );
    return {
      status: 'trial' as const,
      deviceId: device.deviceId,
      trialEndsAt: device.trialEndsAt,
      trialDaysLeft,
      licensedUntil: null,
      codeHint: null,
      serverTime: now,
    };
  }

  return {
    status: 'expired' as const,
    deviceId: device.deviceId,
    trialEndsAt: device.trialEndsAt,
    trialDaysLeft: 0,
    licensedUntil: null,
    codeHint: null,
    serverTime: now,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Public: check or initialize 30-day trial / license status
  app.post('/api/license/status', (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }
    const body = (req.body ?? {}) as { deviceId?: unknown };
    const device = resolveOrCreateDevice(req, body.deviceId);
    setDeviceCookie(req, res, device.deviceId);
    const now = Date.now();
    res.json(evaluateDeviceStatus(device, now));
  });

  // Public: activate a license code for the current device
  app.post('/api/license/activate', (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }
    const ip = getClientIp(req);
    if (isRateLimited('activate', ip, 12, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const body = (req.body ?? {}) as { deviceId?: unknown; code?: unknown };
    const normalized = normalizeCode(body.code);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid code format' });
      return;
    }

    const device = resolveOrCreateDevice(req, body.deviceId);
    setDeviceCookie(req, res, device.deviceId);

    const matched = store.codes.find(
      (c) => !c.revoked && constantTimeStringEqual(c.code, normalized)
    );
    if (!matched) {
      res.status(404).json({ error: 'Invalid or revoked license code' });
      return;
    }

    const alreadyUsedByDevice = matched.usedByDevices.includes(device.deviceId);
    if (
      !alreadyUsedByDevice &&
      matched.maxUses > 0 &&
      matched.usedByDevices.length >= matched.maxUses
    ) {
      res.status(409).json({ error: 'License code has reached its device limit' });
      return;
    }

    const now = Date.now();
    if (!alreadyUsedByDevice) {
      matched.usedByDevices.push(device.deviceId);
    }
    device.activatedCodeId = matched.id;
    device.activatedCodeMask = maskCode(matched.code);
    device.licensedAt = now;
    device.licensedUntil =
      matched.durationDays !== null ? now + matched.durationDays * DAY_MS : null;
    saveStore();

    res.json(evaluateDeviceStatus(device, now));
  });

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envConfigured = Boolean(getEnvAdminPasscode());
    const needsSetup = !envConfigured && !store.adminPasscodeHash;
    const authHeader = req.headers.authorization;
    const authenticated =
      Boolean(authHeader?.startsWith('Bearer ')) &&
      verifyAdminToken(authHeader!.slice(7).trim());
    res.json({
      needsSetup,
      configuredViaEnv: envConfigured,
      authenticated,
    });
  });

  // First-run admin setup/claim (locked once claimed or when ADMIN_PASSCODE env is set)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }
    if (getEnvAdminPasscode() || store.adminPasscodeHash) {
      res.status(409).json({ error: 'Admin passcode is already configured' });
      return;
    }
    const ip = getClientIp(req);
    if (isRateLimited('admin_setup', ip, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many attempts' });
      return;
    }
    const body = (req.body ?? {}) as { passcode?: unknown };
    if (typeof body.passcode !== 'string' || body.passcode.trim().length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters' });
      return;
    }
    store.adminPasscodeHash = hashPasscode(body.passcode.trim());
    saveStore();
    res.json({ ok: true, token: issueAdminToken() });
  });

  // Admin sign-in (returns short-lived Bearer token held in memory only)
  app.post('/api/admin/login', (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }
    const ip = getClientIp(req);
    if (isRateLimited('admin_login', ip, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Wait 15 minutes.' });
      return;
    }
    const body = (req.body ?? {}) as { passcode?: unknown };
    if (typeof body.passcode !== 'string' || !body.passcode.trim()) {
      res.status(400).json({ error: 'Passcode required' });
      return;
    }
    if (!verifyAdminPasscode(body.passcode.trim())) {
      res.status(401).json({ error: 'Incorrect admin passcode' });
      return;
    }
    res.json({ ok: true, token: issueAdminToken() });
  });

  // Admin: list license codes & trial stats
  app.get('/api/admin/codes', requireAdmin, (_req: Request, res: Response) => {
    const now = Date.now();
    const devices = Object.values(store.devices);
    let activeTrials = 0;
    let expiredTrials = 0;
    let licensedDevices = 0;

    for (const d of devices) {
      const evalRes = evaluateDeviceStatus(d, now);
      if (evalRes.status === 'licensed') licensedDevices++;
      else if (evalRes.status === 'trial') activeTrials++;
      else expiredTrials++;
    }

    const codes = [...store.codes]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((c) => ({
        id: c.id,
        code: c.code,
        label: c.label,
        durationDays: c.durationDays,
        maxUses: c.maxUses,
        usedCount: c.usedByDevices.length,
        revoked: c.revoked,
        createdAt: c.createdAt,
      }));

    res.json({
      stats: {
        totalDevices: devices.length,
        activeTrials,
        expiredTrials,
        licensedDevices,
      },
      codes,
    });
  });

  // Admin: create one or more license codes
  app.post('/api/admin/codes', requireAdmin, (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      label?: unknown;
      durationDays?: unknown;
      maxUses?: unknown;
      count?: unknown;
    };

    const label =
      typeof body.label === 'string' ? body.label.trim().slice(0, 80) : '';
    const durationDays =
      body.durationDays === null
        ? null
        : typeof body.durationDays === 'number' &&
          Number.isFinite(body.durationDays) &&
          body.durationDays >= 1 &&
          body.durationDays <= 3650
        ? Math.round(body.durationDays)
        : 365;
    const maxUses =
      typeof body.maxUses === 'number' &&
      Number.isFinite(body.maxUses) &&
      body.maxUses >= 0 &&
      body.maxUses <= 500
        ? Math.round(body.maxUses)
        : 1;
    const count =
      typeof body.count === 'number' &&
      Number.isFinite(body.count) &&
      body.count >= 1 &&
      body.count <= 20
        ? Math.round(body.count)
        : 1;

    const existingCodes = new Set(store.codes.map((c) => c.code));
    const created: LicenseCodeRecord[] = [];
    const now = Date.now();

    for (let i = 0; i < count; i++) {
      let code = generateLicenseCode();
      while (existingCodes.has(code)) {
        code = generateLicenseCode();
      }
      existingCodes.add(code);
      const record: LicenseCodeRecord = {
        id: crypto.randomUUID(),
        code,
        label,
        durationDays,
        maxUses,
        usedByDevices: [],
        revoked: false,
        createdAt: now,
      };
      store.codes.push(record);
      created.push(record);
    }

    saveStore();
    res.status(201).json({
      codes: created.map((c) => ({
        id: c.id,
        code: c.code,
        label: c.label,
        durationDays: c.durationDays,
        maxUses: c.maxUses,
        usedCount: 0,
        revoked: c.revoked,
        createdAt: c.createdAt,
      })),
    });
  });

  // Admin: toggle revoke on a license code
  app.post('/api/admin/codes/:id/revoke', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const target = store.codes.find((c) => c.id === id);
    if (!target) {
      res.status(404).json({ error: 'License code not found' });
      return;
    }
    target.revoked = !target.revoked;
    saveStore();
    res.json({ ok: true, revoked: target.revoked });
  });

  // Admin: delete a license code
  app.delete('/api/admin/codes/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const idx = store.codes.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'License code not found' });
      return;
    }
    store.codes.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('{*splat}', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`YachtRacing Timer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
