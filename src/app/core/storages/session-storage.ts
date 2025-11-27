import *  as CryptoJS from 'crypto-js';

enum keys {
    locked = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-locked'
}

export abstract class SessionStorage {

  private static endCode: string = 'ThWmZq4t7w!z$C&F)J@NcRfUjXn2r5u8x/A?D(G-KaPdSgVkYp3s6v9y$B&E)H@MbQeThWmZq4t7w!z%C*F-JaNdRfUjXn2r5u8x/A?D(G+KbPeShVkYp3s6v9y$B&E)';
  private static locked: boolean;

  static clear(): void {

    this.removeLocked();
  }

  static setLocked(isLocked: boolean): void {

    if (SessionStorage.isBrowser()) {

        const encrypted = this.encrypt(JSON.stringify(isLocked));

        sessionStorage.setItem(keys.locked, encrypted);
    }
  }

  static getLocked(): boolean {
  
    if (SessionStorage.isBrowser()) {

      let decrypt = sessionStorage.getItem(keys.locked);

      SessionStorage.locked = decrypt ? JSON.parse(this.decrypt(decrypt)) : true;

      return SessionStorage.locked;
    }

    return true;
  }

  static removeLocked() {
    
    if(SessionStorage.isBrowser()) sessionStorage.removeItem(keys.locked);
  }

  removeItem(key: string): void {

    try {

      sessionStorage.removeItem(key);

    } catch (e) {

      console.error("Error removing item from sessionStorage", e);
    }
  }

  private static isBrowser(): boolean {

    return typeof window !== 'undefined';
  }

  private static encrypt(txt: string): string {

    try {

      let encJson = CryptoJS.AES.encrypt(JSON.stringify(txt), SessionStorage.endCode).toString();

      let encData = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(encJson));

      return encData;
  
    } catch (e) {
  
      console.error("Error encrypting item from sessionStorage", e);

      return null;
    }
  }   

  private static decrypt(value: string): string {

    try {

      let decData = CryptoJS.enc.Base64.parse(value).toString(CryptoJS.enc.Utf8);

      let bytes = CryptoJS.AES.decrypt(decData, SessionStorage.endCode).toString(CryptoJS.enc.Utf8);

      return JSON.parse(bytes);
  
    } catch (e) {

      console.error("Error decrypting item from sessionStorage", e);

      return null;
    }
  }
}