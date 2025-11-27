import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LicenseKeyService {

  private _agGridLicenseKey: string;

  constructor() {
    
    this._agGridLicenseKey = environment.agGridLicenseKey;
  }

  getAgGridLicenseKey(): string {

    return this._agGridLicenseKey;
  }
}
