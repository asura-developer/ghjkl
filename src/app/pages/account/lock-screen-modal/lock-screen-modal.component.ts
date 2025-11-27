import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { FEMALE_ICON_PATH, MALE_ICON_PATH } from 'src/app/data/models/constants/app-default-value.const';
import { FileManager } from 'src/app/data/models/file-manager.model';
import { AuthService } from 'src/app/data/services/auth.service';

@Component({
  selector: 'app-lock-screen-modal',
  templateUrl: './lock-screen-modal.component.html',
  styleUrl: './lock-screen-modal.component.scss'
})
export class LockScreenModalComponent implements OnInit {

  @ViewChild('f') f!: FormGroupDirective;
  submitted = false;
  fieldTextType!: boolean;
  password: string = '';
  error: string = '';
  isLocked: boolean = false;
  user: any;
  profileImage: FileManager;

  constructor(private authService: AuthService, public modal: NgbActiveModal, public spinner: NgxSpinnerService) { }

  ngOnInit(): void {

    this.user = SharedPreference.getUser();

    this.authService.userAuthProfile.subscribe((file) => {

      const profile = SharedPreference.getProfile();

      const isMale = profile?.gender.toLowerCase() === "m" || profile?.gender.toLowerCase() === "male";

      this.profileImage = profile?.profileImage ? profile.profileImage : { fileUrl: isMale ? MALE_ICON_PATH : FEMALE_ICON_PATH };
    });
  }

  /**
   * Unlock Screen
   */
  unlock() {

    this.submitted = true;

    if (this.f.invalid) return;

    this.spinner.show();

    this.authService.unlockScreen({ password: this.password }).subscribe({

      next: (res: any) => {

        if (res.success) {

          this.modal.close(0);

        } else {  

          this.error = res.message;
        }
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.error = err.message;
      },
      complete: () => {

        this.spinner.hide();
      }
    });
  }

  /**
   * Logout the user
   */
  logout() {

    this.spinner.show();

    this.authService.logout({}).subscribe({

      next: (res: any) => {

        if (res.success) {

          this.modal.close(0);
        }
      },
      error: (err: ResponseError) => {

        this.spinner.hide();
        this.error = err.message
      },
      complete: () => {

        this.spinner.hide();
      }
    })
  }

  /**
   * Password Hide/Show
   */
  toggleFieldTextType() {

    this.fieldTextType = !this.fieldTextType;
  }
}
