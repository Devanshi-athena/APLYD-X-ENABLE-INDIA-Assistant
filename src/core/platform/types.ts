/**
 * Everything the app needs from the device goes through this interface.
 * Today: the web implementation (web.ts). After funding: add a Capacitor
 * implementation (native calls, file system, notifications) and switch it in
 * index.ts. Modules never call browser or native APIs directly.
 */
export interface Platform {
  /** Open the phone dialer. Returns false if the number is a placeholder. */
  call(phone: string): boolean;
  /** Share text (fault summary, etc.) via the system share sheet or WhatsApp. */
  share(text: string): Promise<void>;
  /** Ask the browser not to clear our offline data. */
  requestPersistentStorage(): Promise<boolean>;
  /** Short vibration, if the device supports it and the user allows it. */
  vibrate(ms: number): void;
  /** Save a file (backup export). */
  saveFile(name: string, data: Blob): void;
  isOnline(): boolean;
}
