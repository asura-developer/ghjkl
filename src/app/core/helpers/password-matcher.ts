import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';

export function passwordMatcher(password: string, confirmPassword: string) {

  return (formGroup: FormGroup) => {

    const passwordControl = formGroup.controls[password];
    const confirmPasswordControl = formGroup.controls[confirmPassword];

    if (confirmPasswordControl.errors && !confirmPasswordControl.errors.mustMatch) {
      // return if another validator has already found an error on the confirmPasswordControl
      return;
    }

    // set error on confirmPasswordControl if validation fails
    if (passwordControl.value !== confirmPasswordControl.value) {

      confirmPasswordControl.setErrors({ mustMatch: true });
    } else {

      confirmPasswordControl.setErrors(null);
    }
  }
}


