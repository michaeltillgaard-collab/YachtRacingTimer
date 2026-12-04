import type { Language } from '../i18n/translations';

const LOCALE_BY_LANG: Record<Language, string> = {
  en: 'en-US',
  da: 'da-DK',
  de: 'de-DE',
};

export const SPOKEN_COUNTDOWN_WORDS: Record<Language, Record<number, string>> = {
  en: { 5: 'five', 4: 'four', 3: 'three', 2: 'two', 1: 'one', 0: 'start' },
  da: { 5: 'fem', 4: 'fire', 3: 'tre', 2: 'to', 1: 'et', 0: 'start' },
  de: { 5: 'fünf', 4: 'vier', 3: 'drei', 2: 'zwei', 1: 'eins', 0: 'start' },
};

export const SPOKEN_COUNTDOWN_TEST_PHRASE: Record<Language, string> = {
  en: 'Five, four, three',
  da: 'Fem, fire, tre',
  de: 'Fünf, vier, drei',
};

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function pickVoiceForLang(lang: Language): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    const prefix = lang.toLowerCase();
    const exactLocal = voices.find(
      (v) => v.lang.toLowerCase().startsWith(prefix) && v.localService
    );
    if (exactLocal) return exactLocal;
    return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ?? null;
  } catch {
    return null;
  }
}

let speechPrimed = false;

export function unlockSpeechSynthesis(): boolean {
  if (!isSpeechSupported()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.getVoices();
    if (synth.paused) {
      synth.resume();
    }
    if (!speechPrimed && !synth.speaking) {
      const primer = new SpeechSynthesisUtterance('');
      primer.volume = 0;
      primer.rate = 2;
      synth.speak(primer);
      speechPrimed = true;
    }
    return true;
  } catch {
    return false;
  }
}

export function speakCountdownWord(
  text: string,
  lang: Language,
  interrupt = false
): void {
  if (!isSpeechSupported()) return;
  try {
    const synth = window.speechSynthesis;
    if (interrupt) {
      synth.cancel();
    }
    if (synth.paused) {
      synth.resume();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LOCALE_BY_LANG[lang];
    const matchedVoice = pickVoiceForLang(lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    synth.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

export function stopSpeechCountdown(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors
  }
}
