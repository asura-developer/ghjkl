import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { passwordMatcher } from 'src/app/core/helpers/password-matcher';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { AuthService } from 'src/app/data/services/auth.service';

@Component({
  selector: 'app-change-password-modal',
  templateUrl: './change-password-modal.component.html',
  styleUrls: ['./change-password-modal.component.scss']
})
export class ChangePasswordModalComponent implements OnInit {

  form!: UntypedFormGroup;
  submitted = false;
  errorMessage: any = '';

  fieldTextType!: boolean;
  closeResult = '';

  constructor(
    public modal: NgbActiveModal,
    private formBuilder: UntypedFormBuilder,
    private spinner: NgxSpinnerService,
    private toastrService: ToastrService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {

    //Validation Set
    this.form = this.formBuilder.group(
      {
        password: ['', [Validators.required]],
        new_password: ['', [Validators.required]],
        confirm_password: ['', [Validators.required]],
        terminate_device: ['', []]
      },
      {
        validators: passwordMatcher('new_password', 'confirm_password')
      }
    );

  }

  // convenience getter for easy access to form fields
  get f() {

    return this.form.controls;
  }

  toggleFieldTextType() {

    this.fieldTextType = !this.fieldTextType;
  }

  params() {

    return {

      currentPassword: this.form.value.password,
      newPassword: this.form.value.new_password,
      terminateTokenStatus: this.form.value.terminate_device ? 1 : 0,
      keepLoginStatus: this.form.value.terminate_device ? 0 : 1
    }
  }

  onSubmit() {

    this.submitted = true;
    if (this.form.invalid) return;

    this.spinner.show();
    this.authService.changePassword(this.params()).subscribe({

      next: (res) => {

        if (res.success) {

          this.spinner.hide();
          this.modal.close(this.form.value);
        }
        else {

          this.spinner.hide();
          this.errorMessage = res.error.message ?? null;
        }
      },
      error: (err: ResponseError) => {

        this.spinner.hide();
        this.errorMessage = err.message ?? null;
      },
      complete: () => {
        this.spinner.hide();
        this.toastrService.success('Your password has been changed successfully!', 'Success');
      }
    });
  }
}
