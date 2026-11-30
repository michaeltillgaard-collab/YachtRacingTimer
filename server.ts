import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

interface LicenseRecord {
  id: string;
  code: string;
  label: string;
  maxActivations: number;
  activations: number;
  activationVersion: number;
  revoked: boolean;
  createdAt: string;
  expiresAt: string | null;
  lastActivatedAt: string | null;
}

interface LicenseStoreData {
  licensingEnabled: boolean;
  adminHash: string | null;
  licenses: LicenseRecord[];
}

interface AdminTokenPayload {
  role: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

interface LicenseCookiePayload {
  id: string;
  v: number;
  iat: number;
  exp: number;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const LICENSE_COOKIE_NAME = 'yrt_license';
const ADMIN_TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const LICENSE_COOKIE_TTL_SEC = 60 * 60 * 24 * 365; // 1 year
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'licenses.json');

if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid license store path.');
}

const revokedAdminJtis = new Map<string, number>();
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(bucketKey: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateLimits.size > 500) {
    for (const [key, entry] of rateLimits.entries()) {
      if (entry.resetAt <= now) {
        rateLimits.delete(key);
      }
    }
  }
  const existing = rateLimits.get(bucketKey);
  if (!existing || existing.resetAt <= now) {
    rateLimits.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function getEnvAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() ?? '';
}

function timingSafeCompareText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasscodeScrypt(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPasscodeScrypt(passcode: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded, 'utf8')
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedPayload<T>(token: string): T | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded, 'utf8')
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const raw = Buffer.from(encoded, 'base64url').toString('utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function defaultStore(): LicenseStoreData {
  return {
    licensingEnabled: true,
    adminHash: null,
    licenses: [],
  };
}

function ensureStoreLoaded(): LicenseStoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial = defaultStore();
    writeStoreFile(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LicenseStoreData>;
    return {
      licensingEnabled: typeof parsed.licensingEnabled === 'boolean' ? parsed.licensingEnabled : true,
      adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : null,
      licenses: Array.isArray(parsed.licenses) ? parsed.licenses : [],
    };
  } catch {
    return defaultStore();
  }
}

function writeStoreFile(data: LicenseStoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.resolve(DATA_DIR, `licenses.${process.pid}.${Date.now()}.tmp`);
  if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path.');
  }
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, STORE_FILE);
}

let storeQueue: Promise<unknown> = Promise.resolve();

function withStoreLock<T>(fn: (store: LicenseStoreData) => T | Promise<T>): Promise<T> {
  const run = storeQueue.then(async () => {
    const store = ensureStoreLoaded();
    return fn(store);
  });
  storeQueue = run.catch(() => undefined);
  return run;
}

function generateLicenseCode(): string {
  const randomChars = (len: number): string => {
    const bytes = crypto.randomBytes(len);
    let out = '';
    for (let i = 0; i < len; i += 1) {
      out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return out;
  };
  return `YRT-${randomChars(4)}-${randomChars(4)}`;
}

function maskLicenseCode(code: string): string {
  const parts = code.split('-');
  if (parts.length === 3) {
    return `${parts[0]}-••••-${parts[2]}`;
  }
  if (code.length <= 4) return '••••';
  return `••••-${code.slice(-4)}`;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isRequestHttps(req: Request): boolean {
  const forwardedProto = req.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return req.secure;
}

function setLicenseCookie(req: Request, res: Response, token: string, maxAgeSeconds: number): void {
  const https = isRequestHttps(req);
  const attrs = [
    `${LICENSE_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
    https ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearLicenseCookie(req: Request, res: Response): void {
  const https = isRequestHttps(req);
  const attrs = [
    `${LICENSE_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    https ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function extractBearerToken(req: Request): string | null {
  const auth = req.get('authorization');
  if (!auth) return null;
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return match ? match[1].trim() : null;
}

function verifyAdminToken(token: string | null): AdminTokenPayload | null {
  if (!token) return null;
  const payload = verifySignedPayload<AdminTokenPayload>(token);
  if (!payload || payload.role !== 'admin' || typeof payload.exp !== 'number') {
    return null;
  }
  const now = Date.now();
  if (payload.exp <= now) return null;
  for (const [jti, exp] of revokedAdminJtis.entries()) {
    if (exp <= now) revokedAdminJtis.delete(jti);
  }
  if (revokedAdminJtis.has(payload.jti)) return null;
  return payload;
}

function issueAdminToken(): string {
  const now = Date.now();
  const payload: AdminTokenPayload = {
    role: 'admin',
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ADMIN_TOKEN_TTL_MS,
  };
  return signPayload(payload);
}

function verifyCsrfHeader(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }
  const origin = req.get('origin');
  const host = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        res.status(403).json({ error: 'Origin mismatch.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid origin.' });
      return;
    }
  }
  if (req.get('x-requested-with') !== 'XMLHttpRequest') {
    res.status(403).json({ error: 'Missing request header.' });
    return;
  }
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function isLicenseExpired(record: LicenseRecord, nowMs = Date.now()): boolean {
  if (!record.expiresAt) return false;
  const expMs = Date.parse(record.expiresAt);
  return Number.isFinite(expMs) && expMs <= nowMs;
}

async function createServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.use('/api', verifyCsrfHeader);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/license/status', async (req, res) => {
    try {
      const result = await withStoreLock((store) => {
        if (!store.licensingEnabled) {
          return {
            licensingEnabled: false,
            licensed: true,
            license: null,
          };
        }

        const cookies = parseCookies(req.headers.cookie);
        const rawToken = cookies[LICENSE_COOKIE_NAME];
        if (!rawToken) {
          return {
            licensingEnabled: true,
            licensed: false,
            license: null,
          };
        }

        const payload = verifySignedPayload<LicenseCookiePayload>(rawToken);
        if (!payload || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
          return {
            licensingEnabled: true,
            licensed: false,
            license: null,
            clearCookie: true,
          };
        }

        const record = store.licenses.find((item) => item.id === payload.id);
        if (
          !record ||
          record.revoked ||
          record.activationVersion !== payload.v ||
          isLicenseExpired(record)
        ) {
          return {
            licensingEnabled: true,
            licensed: false,
            license: null,
            clearCookie: true,
          };
        }

        return {
          licensingEnabled: true,
          licensed: true,
          license: {
            codeMasked: maskLicenseCode(record.code),
            label: record.label,
            expiresAt: record.expiresAt,
          },
        };
      });

      if (result.clearCookie) {
        clearLicenseCookie(req, res);
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        licensingEnabled: result.licensingEnabled,
        licensed: result.licensed,
        license: result.license,
      });
    } catch {
      res.status(500).json({ error: 'Unable to check license status.' });
    }
  });

  app.post('/api/license/activate', async (req, res) => {
    const clientKey = `activate:${req.ip || 'unknown'}`;
    if (!checkRateLimit(clientKey, 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    if (!/^[A-Z0-9-]{4,32}$/.test(rawCode)) {
      res.status(400).json({ error: 'INVALID_FORMAT' });
      return;
    }

    try {
      const outcome = await withStoreLock((store) => {
        const record = store.licenses.find((item) => timingSafeCompareText(item.code, rawCode));
        if (!record) {
          return { status: 404 as const, error: 'CODE_NOT_FOUND' };
        }
        if (record.revoked) {
          return { status: 403 as const, error: 'CODE_REVOKED' };
        }
        if (isLicenseExpired(record)) {
          return { status: 403 as const, error: 'CODE_EXPIRED' };
        }
        if (record.activations >= record.maxActivations) {
          return { status: 403 as const, error: 'MAX_ACTIVATIONS' };
        }

        record.activations += 1;
        record.lastActivatedAt = new Date().toISOString();
        writeStoreFile(store);

        const expMs = record.expiresAt
          ? Math.min(Date.parse(record.expiresAt), Date.now() + LICENSE_COOKIE_TTL_SEC * 1000)
          : Date.now() + LICENSE_COOKIE_TTL_SEC * 1000;

        const cookiePayload: LicenseCookiePayload = {
          id: record.id,
          v: record.activationVersion,
          iat: Date.now(),
          exp: expMs,
        };

        return {
          status: 200 as const,
          cookieToken: signPayload(cookiePayload),
          maxAgeSec: Math.max(60, Math.floor((expMs - Date.now()) / 1000)),
          license: {
            codeMasked: maskLicenseCode(record.code),
            label: record.label,
            expiresAt: record.expiresAt,
          },
        };
      });

      if (outcome.status !== 200) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }

      setLicenseCookie(req, res, outcome.cookieToken, outcome.maxAgeSec);
      res.json({ ok: true, license: outcome.license });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.post('/api/license/deactivate', (req, res) => {
    clearLicenseCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/admin/auth-status', async (req, res) => {
    try {
      const store = await withStoreLock((s) => s);
      const envConfigured = getEnvAdminPasscode().length > 0;
      const claimed = Boolean(store.adminHash);
      const authenticated = Boolean(verifyAdminToken(extractBearerToken(req)));
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        envConfigured,
        claimed,
        authenticated,
        licensingEnabled: store.licensingEnabled,
      });
    } catch {
      res.status(500).json({ error: 'Unable to check admin status.' });
    }
  });

  app.post('/api/admin/setup', async (req, res) => {
    const clientKey = `admin-setup:${req.ip || 'unknown'}`;
    if (!checkRateLimit(clientKey, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'TOO_MANY_ATTEMPTS' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'PASSCODE_TOO_SHORT' });
      return;
    }

    try {
      const outcome = await withStoreLock((store) => {
        if (getEnvAdminPasscode().length > 0 || store.adminHash) {
          return { status: 409 as const, error: 'ALREADY_CONFIGURED' };
        }
        store.adminHash = hashPasscodeScrypt(passcode);
        writeStoreFile(store);
        return {
          status: 200 as const,
          token: issueAdminToken(),
        };
      });

      if (outcome.status !== 200) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }

      res.json({ ok: true, token: outcome.token });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.post('/api/admin/login', async (req, res) => {
    const clientKey = `admin-login:${req.ip || 'unknown'}`;
    if (!checkRateLimit(clientKey, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'TOO_MANY_ATTEMPTS' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode || passcode.length > 128) {
      res.status(400).json({ error: 'INVALID_CREDENTIALS' });
      return;
    }

    try {
      const store = await withStoreLock((s) => s);
      const envPasscode = getEnvAdminPasscode();

      let valid = false;
      if (envPasscode.length > 0) {
        valid = timingSafeCompareText(passcode, envPasscode);
      } else if (store.adminHash) {
        valid = verifyPasscodeScrypt(passcode, store.adminHash);
      } else {
        res.status(409).json({ error: 'SETUP_REQUIRED' });
        return;
      }

      if (!valid) {
        res.status(401).json({ error: 'INVALID_CREDENTIALS' });
        return;
      }

      res.json({ ok: true, token: issueAdminToken() });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const payload = verifyAdminToken(extractBearerToken(req));
    if (payload) {
      revokedAdminJtis.set(payload.jti, payload.exp);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/licenses', requireAdmin, async (_req, res) => {
    try {
      const data = await withStoreLock((store) => ({
        licensingEnabled: store.licensingEnabled,
        envConfigured: getEnvAdminPasscode().length > 0,
        licenses: store.licenses,
      }));
      res.setHeader('Cache-Control', 'no-store');
      res.json(data);
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.post('/api/admin/licenses', requireAdmin, async (req, res) => {
    const label = typeof req.body?.label === 'string' ? req.body.label.trim().slice(0, 80) : '';
    const maxActRaw = Number(req.body?.maxActivations);
    const maxActivations = Number.isInteger(maxActRaw) ? Math.min(100, Math.max(1, maxActRaw)) : 2;
    const countRaw = Number(req.body?.count);
    const count = Number.isInteger(countRaw) ? Math.min(20, Math.max(1, countRaw)) : 1;
    const expiresInDaysRaw = req.body?.expiresInDays;
    let expiresAt: string | null = null;
    if (expiresInDaysRaw !== null && expiresInDaysRaw !== undefined && expiresInDaysRaw !== '') {
      const days = Number(expiresInDaysRaw);
      if (!Number.isFinite(days) || days < 1 || days > 3650) {
        res.status(400).json({ error: 'INVALID_EXPIRY' });
        return;
      }
      expiresAt = new Date(Date.now() + Math.round(days) * 86_400_000).toISOString();
    }

    try {
      const created = await withStoreLock((store) => {
        const existingCodes = new Set(store.licenses.map((l) => l.code));
        const batch: LicenseRecord[] = [];
        for (let i = 0; i < count; i += 1) {
          let code = generateLicenseCode();
          while (existingCodes.has(code)) {
            code = generateLicenseCode();
          }
          existingCodes.add(code);
          const record: LicenseRecord = {
            id: crypto.randomUUID(),
            code,
            label: count > 1 && label ? `${label} #${i + 1}` : label,
            maxActivations,
            activations: 0,
            activationVersion: 1,
            revoked: false,
            createdAt: new Date().toISOString(),
            expiresAt,
            lastActivatedAt: null,
          };
          store.licenses.unshift(record);
          batch.push(record);
        }
        writeStoreFile(store);
        return batch;
      });
      res.status(201).json({ licenses: created });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.patch('/api/admin/licenses/:id', requireAdmin, async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    if (!id) {
      res.status(400).json({ error: 'INVALID_ID' });
      return;
    }

    try {
      const updated = await withStoreLock((store) => {
        const record = store.licenses.find((l) => l.id === id);
        if (!record) return null;

        if (typeof req.body?.revoked === 'boolean') {
          record.revoked = req.body.revoked;
        }
        if (req.body?.resetActivations === true) {
          record.activations = 0;
          record.activationVersion += 1;
        }
        if (typeof req.body?.label === 'string') {
          record.label = req.body.label.trim().slice(0, 80);
        }
        writeStoreFile(store);
        return record;
      });

      if (!updated) {
        res.status(404).json({ error: 'NOT_FOUND' });
        return;
      }

      res.json({ license: updated });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.delete('/api/admin/licenses/:id', requireAdmin, async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    if (!id) {
      res.status(400).json({ error: 'INVALID_ID' });
      return;
    }

    try {
      const deleted = await withStoreLock((store) => {
        const prevLen = store.licenses.length;
        store.licenses = store.licenses.filter((l) => l.id !== id);
        if (store.licenses.length === prevLen) return false;
        writeStoreFile(store);
        return true;
      });

      if (!deleted) {
        res.status(404).json({ error: 'NOT_FOUND' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.post('/api/admin/settings', requireAdmin, async (req, res) => {
    if (typeof req.body?.licensingEnabled !== 'boolean') {
      res.status(400).json({ error: 'INVALID_SETTING' });
      return;
    }

    try {
      const licensingEnabled = await withStoreLock((store) => {
        store.licensingEnabled = req.body.licensingEnabled;
        writeStoreFile(store);
        return store.licensingEnabled;
      });
      res.json({ ok: true, licensingEnabled });
    } catch {
      res.status(500).json({ error: 'SERVER_ERROR' });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexPath = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(indexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YachtRacing Timer server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
