import CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

/**
 * Generate a Base64-encoded AES key
 */
export function generateAesKey(): string {

  const key = CryptoJS.lib.WordArray.random(16); // 128-bit key
  
  return CryptoJS.enc.Base64.stringify(key);
}

/**
 * Encrypt JSON data using AES-128-ECB
 */
export function aesEncrypt(data: any): string {

  const key = CryptoJS.enc.Base64.parse(environment.aesEncryptionKey);

  const jsonData = JSON.stringify(data);

  const encrypted = CryptoJS.AES.encrypt(jsonData, key, {

    mode: CryptoJS.mode.ECB,

    padding: CryptoJS.pad.Pkcs7,
  });

  return encrypted.toString(); // Return encrypted data as Base64 string
}

/**
 * Decrypt AES-128-ECB encrypted data
 */
export function aesDecrypt(encryptedData: string, base64Key: string): any {

  const key = CryptoJS.enc.Base64.parse(base64Key);

  const decrypted = CryptoJS.AES.decrypt(encryptedData, key, {

    mode: CryptoJS.mode.ECB,

    padding: CryptoJS.pad.Pkcs7,
  });

  const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);

  return JSON.parse(decryptedText);
}
