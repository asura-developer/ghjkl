import { Injectable } from '@angular/core';
import { HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { SharedPreference } from '../storages/shared-preference';
import { CookieService } from 'ngx-cookie-service';
import { DeviceDetectorService } from 'ngx-device-detector';
import { getCurrentUnixTimestamp, generateHmacSHA512Base64 } from '../helpers/app-helpers';
import { environment } from 'src/environments/environment';
import { timeout } from 'rxjs';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  private readonly defaultTimeout = 30000; // Timeout 30 seconds

  constructor(
    public _cookiesService: CookieService,
    private deviceDetectorService: DeviceDetectorService
  ) { }

  intercept(request: HttpRequest<any>, next: HttpHandler) {

    const lang = this._cookiesService.get('lang');
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const currentUnixTimestamp = getCurrentUnixTimestamp().toString();
    const auth = SharedPreference.getAuth();
    const currentBranchId = auth?.branch?.branchId ?? null;
    const deviceInfo = this.deviceDetectorService.getDeviceInfo();
    const tokenType = auth?.tokenType ?? 'Bearer ';
    const accessToken = auth?.accessToken;
    const refreshToken = auth?.refreshToken;
    const secretKey = environment.secretKey;
    const secretVaule = deviceInfo.device + deviceInfo.os + deviceInfo.os_version + currentUnixTimestamp;
    const secretKeyEncrypted = generateHmacSHA512Base64(secretKey, secretVaule);

    let headers: { [header: string]: string } = { };

    headers['Accept'] = 'application/json';
    headers['Accept-Language'] = lang.length === 0 ? 'en' : lang;
    headers['Timezone'] = timezone;
    headers['Current-Branch-Id'] = currentBranchId ?? '';
    headers['Device-Token'] = '';
    headers['Notification-Platform'] = 'ONESIGNAl';
    headers['Device-Platform'] = 'WEB';
    headers['Device-Name'] = deviceInfo.device;
    headers['Device-OS'] = deviceInfo.os;
    headers['Device-Version'] = deviceInfo.os_version;
    headers['App-Version'] = '1.0.0';
    headers['Build-Number'] = '250711001';
    headers['Secret-Key'] = secretKeyEncrypted ?? '';
    headers['Request-Time'] = currentUnixTimestamp ?? '';

    if (auth && tokenType && accessToken && refreshToken) {

      headers['Authorization'] = 'Bearer ' + accessToken;
    }

    request = request.clone({ setHeaders: headers });

    return next.handle(request).pipe(timeout(this.defaultTimeout));
  }
}
