import { User } from "src/app/data/models/user-auth.model";
import { DatePipe } from '@angular/common';
import { BranchSelection, CompanyBranch } from "./company.model";

export class Auth {

  private pipe = new DatePipe('en-US');

  account?: User;
  branch?: BranchSelection;
  homeBranch?: BranchSelection;
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
  ttl: number = 0;
  ttlActiveDate?: Date;
  ttlExpiredDate?: Date;

  setAuth(auth: Auth) {

    if (auth) {

      this.account = auth.account ? auth.account : undefined;
      this.branch = auth.branch ? auth.branch : undefined;
      this.homeBranch = auth.homeBranch ? auth.homeBranch : undefined;
      this.account.branch = this.branch;
      this.accessToken = auth.accessToken ? auth.accessToken : undefined;
      this.refreshToken = auth.refreshToken ? auth.refreshToken : undefined;
      this.tokenType = auth.tokenType ? auth.tokenType : "Bearer ";
      this.ttl = auth.ttl ? auth.ttl : 0;

      if (this.ttl > 0) {

        let today = new Date();
        let expired = new Date().setMilliseconds(this.ttl > 0 ? (this.ttl * 1000 * 60) : 0);

        this.ttlActiveDate = new Date(today);
        this.ttlExpiredDate = new Date(expired);
      }
      else {

        this.ttlActiveDate = undefined;
        this.ttlExpiredDate = undefined;
      }
    }
  }

  setTokenAuth(accessToken: string, refreshToken: string, tokenType: string, ttl: number): void {

    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.tokenType = tokenType;
    this.ttl = ttl;

    let today = new Date();
    let expired = new Date().setMilliseconds(this.ttl > 0 ? this.ttl * 1000 : 0);

    this.ttlActiveDate = new Date(today);
    this.ttlExpiredDate = new Date(expired);
  }
}
