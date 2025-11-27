import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { hasRequiredAuthority } from 'src/app/core/helpers/authority.helper';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { LockScreenService } from './lock-screen.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SplashModalComponent } from 'src/app/pages/shared/splash-modal/splash-modal.component';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {

  private modalRef: NgbModalRef | null = null;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private authService: AuthService,
    private router: Router,
    private lockScreenService: LockScreenService,
    private modalService: NgbModal
  ) { }

  checkAuthentication() {

    this.modalRef = this.modalService.open(SplashModalComponent, { windowClass: 'modal-holder', centered: true, backdrop: 'static',  keyboard: false, fullscreen: true });

    this.authService.authenticated({}).subscribe({

      next: (res) => {

        if (!res.success) {

          SharedPreference.clear();

          this.router.navigate(['/login']);
        }
      },
      complete: () => {

        setTimeout(() => this.modalRef.close(), 1000);
      },
      error: (err: any) => {

        setTimeout(() => this.modalRef.close(), 1000);
      }
    });
  }

  canPerformAction(requiredAuthorities: string[]): boolean {

    if (this.lockScreenService.checkLockedState()) return;

    if (!hasRequiredAuthority(requiredAuthorities)) {

			const { _permission_denied, _permission_denied_msg } = this.translate.instant(["_permission_denied", "_permission_denied_msg"]);

			this.toastr.error(_permission_denied_msg, _permission_denied + "!");

			return false;

		} else {

      return true;
    }
  }

  checkPermission(requiredAuthorities: string[]): boolean {

    if (this.lockScreenService.checkLockedState()) return;

    if (!hasRequiredAuthority(requiredAuthorities)) {

      const { _permission_denied, _permission_denied_msg } = this.translate.instant(["_permission_denied", "_permission_denied_msg"]);

      return false;

    } else {

      return true;
    }
  }
}
