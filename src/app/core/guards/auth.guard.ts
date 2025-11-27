import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { SharedPreference } from '../storages/shared-preference';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

    constructor(private router: Router) { }
    
    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

        let auth = this.isAuth();

        if (route.routeConfig?.path === 'login') {

            if (this.isAuth()) {

                this.router.navigate(['/']);
                return false;
            }
        }
        else {

            if (!this.isAuth()) {

                this.router.navigate(['/login']);
                return false;
            }
        }

        return true;
    }

    isAuth(): boolean {

        if (SharedPreference.isBrowser()) {

            let auth = SharedPreference.getAuth();
            let account_number = auth.account?.accountNumber ?? null;
            let token: string = auth.accessToken ?? '';
            let ttl: number = auth.ttl ?? 0;

            let currentDate = new Date();
            let activeDate = auth.ttlActiveDate ?? new Date();
            let expiredDate = auth.ttlExpiredDate ?? new Date();

            if (auth && account_number && token != '' && ttl > 0 && (activeDate <= currentDate && currentDate < expiredDate)) {

                return true;
            }

            return false;

        } else {

            return false;
        }
    }
}
