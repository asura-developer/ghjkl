import { Injectable } from '@angular/core';
import *  as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class LocalService {

  key = "123";

  constructor() { }

  public saveData(key: string, value: string) {
    localStorage.setItem(key, this.encrypt(value));
  }

  public getData(key: string) {
    let data = localStorage.getItem(key) || "";
    return this.decrypt(data);
  }

  public removeData(key: string) {
    localStorage.removeItem(key);
  }

  public clearData() {
    localStorage.clear();
  }

  private encrypt(txt: string): string {
    let encJson = CryptoJS.AES.encrypt(JSON.stringify(txt), this.key).toString()
    let encData = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(encJson))
    return encData;
  }

  private decrypt(txtToDecrypt: string) {
    let decData = CryptoJS.enc.Base64.parse(txtToDecrypt).toString(CryptoJS.enc.Utf8)
    let bytes = CryptoJS.AES.decrypt(decData, this.key).toString(CryptoJS.enc.Utf8)
    return JSON.parse(bytes);
  }

}
