/**
 * Vietnamese Web Speech API voice guidance for the Gardeni Photobooth capture studio.
 * Automatically picks a vi-VN voice when available and degrades silently if unavailable.
 */

let cachedViVoice: SpeechSynthesisVoice | null = null;

function resolveVietnameseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  if (cachedViVoice) return cachedViVoice;
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
  if (exact) {
    cachedViVoice = exact;
    return exact;
  }
  return null;
}

export function stopVoiceGuidance(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

export function speakVietnamesePrompt(
  text: string,
  options?: { rate?: number; pitch?: number; interrupt?: boolean },
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (!text.trim()) return;

  try {
    if (options?.interrupt !== false) {
      window.speechSynthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = options?.rate ?? 1.02;
    utterance.pitch = options?.pitch ?? 1.04;
    utterance.volume = 0.92;

    const voice = resolveVietnameseVoice();
    if (voice) {
      utterance.voice = voice;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    // Safe silent fallback
  }
}
