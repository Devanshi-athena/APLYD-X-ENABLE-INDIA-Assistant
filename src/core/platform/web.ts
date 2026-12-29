import type { Platform } from './types';

const PLACEHOLDER_PHONE = /^0+$/;

export const webPlatform: Platform = {
  call(phone) {
    const digits = phone.replace(/[^\d+]/g, '');
    if (!digits || PLACEHOLDER_PHONE.test(digits.replace('+', ''))) return false;
    window.location.href = `tel:${digits}`;
    return true;
  },

  async share(text) {
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // user cancelled, or share failed: fall through to WhatsApp link
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  },

  async requestPersistentStorage() {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return navigator.storage.persist();
  },

  vibrate(ms) {
    navigator.vibrate?.(ms);
  },

  saveFile(name, data) {
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  isOnline() {
    return navigator.onLine;
  },
};
