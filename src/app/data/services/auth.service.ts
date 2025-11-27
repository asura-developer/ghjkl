import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { environment } from 'src/environments/environment';
import { Api } from '../models/api.models';
import { Auth } from '../models/auth.models';
import { User, UserAuthProfile } from '../models/user-auth.model';
import { RequestService } from './request.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private userAuthProfileSubject = new BehaviorSubject<UserAuthProfile>({});

  public userAuthProfile = this.userAuthProfileSubject.asObservable();

  constructor(private router: Router, private requestService: RequestService) { }

  login(params: any): Observable<Auth> {

    return this.requestService.postJSON<Api>(environment.v1.login, { params }).pipe(map(res => {

      let data = res.payload ?? null;
      let fcp = data?.auth?.forceChangePassword ?? 1;

      if (fcp === 1) {

        let account = new User();
        account.userAuthId = data.auth?.authId;
        account.username = data.auth?.username ?? null;

        let auth = new Auth();
        auth.account = account;
        auth.setTokenAuth(data.accessToken, data.refreshToken, data.ttlType, data.ttl ?? 0);
        SharedPreference.setAuth(auth);

      } else {

        let account = new User();
        account.userAuthId = data.auth?.authId;
        account.accountNumber = data.auth?.accountNumber ?? null;
        account.username = data.auth?.username ?? null;
        account.firstName = data.auth?.firstName ?? null;
        account.lastName = data.auth?.lastName ?? null;

        let auth = new Auth();
        auth.account = account;
        auth.setTokenAuth(data.accessToken, data.refreshToken, data.ttlType, data.ttl);
        auth.branch = data.auth?.branch ?? {};
        auth.homeBranch = data.auth?.homeBranch ?? {};
        SharedPreference.setAuth(auth);

      }

      return res.payload;
    }));
  }

  logout(params: {}): Observable<Api> {

    return this.requestService.postJSON<Api>(environment.v1.logout, { params }).pipe(

      map(res => {

        SharedPreference.removeAuth();

        this.router.navigate(['/login']);

        return res;
      })
    );
  }


  // Handle Change Password
  changePassword(params: { currentPassword: string; newPassword: string; terminateTokenStatus: Number; keepLoginStatus: Number }): Observable<Api> {

    let newParams: any = {
      refreshToken: SharedPreference.getAuth().refreshToken ?? null,
      currentPassword: params.currentPassword,
      newPassword: params.newPassword,
      terminateTokenStatus: params.terminateTokenStatus,
      keepLoginStatus: params.keepLoginStatus
    };

    return this.requestService.postJSON<Api>(environment.v1.changePassword, { params: newParams }).pipe(map(res => {

      let data = res.payload ?? null;

      if (res.success && data && data.auth && data.accessToken && data.refreshToken) {

        let account = new User();

        account.accountNumber = data.auth?.accountNumber ?? null;
        account.username = data.auth?.username ?? null;
        account.firstName = data.auth?.firstName ?? null;
        account.lastName = data.auth?.lastName ?? null;

        let auth = new Auth();
        auth.account = account;
        auth.setTokenAuth(data.accessToken, data.refreshToken, data.ttlType, data.ttl);
        SharedPreference.setAuth(auth);
        this.router.navigate(['/']);

      } else {

        SharedPreference.removeAuth();
        this.router.navigate(['/login']);
      }

      return res;
    }));
  }

  unlockScreen(params: any): Observable<Api> {

    return this.requestService.postJSON<Api>(environment.v1.unlockScreen, { params: params }).pipe(map(res => { return res; }));
  }

  authenticated(params: any): Observable<Api> {

    return this.requestService.postJSON<Api>(environment.v1.authenticated, { params: params }).pipe(map(res => { return res; }));
  }

  profile(params: any): Observable<Api> {

    return this.requestService.postJSON<Api>(environment.v1.profile, { params: params }).pipe(map(res => { return res; }));
  }

  setProfile(profile: UserAuthProfile): void {

    SharedPreference.setProfile(profile);
    
    this.userAuthProfileSubject.next(profile);
  }
}
