import { Directive, HostListener, Input } from '@angular/core';
import { NgControl } from '@angular/forms';
import { ValidationType } from 'src/app/data/models/app.model';
import { MAX_CODE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';

@Directive({
  selector: '[appInputValidator]'
})
export class InputValidatorDirective {

  @Input() validationType?: ValidationType;
  @Input() customRegex?: string = '';
  @Input() customCharacter?: string = '';
  private khmerCharacterRange = /[\u1780-\u17FF]/;

  constructor(private ngControl: NgControl) { }

  @HostListener('keypress', ['$event'])
  onKeyPress(event: KeyboardEvent) {

    const char = event.key;

    let isValid = false;

    switch(this.validationType) {

      case 'disabled': {

        event.preventDefault();

        isValid = false;

        break;
      }

      case 'code': {

        isValid = /[a-zA-Z\d]/.test(char);

        if (isValid) {

          event.preventDefault();

          const inputElement = this.ngControl.control?.value || '';

          if (inputElement?.length < MAX_CODE_LENGTH) {

            const uppercaseChar = char.toUpperCase();

            this.ngControl.control?.setValue(inputElement + uppercaseChar);
          }
        }

        break;
      }

      case 'title': {

        isValid = /^[a-zA-Z\s\d]+$/.test(char) || this.khmerCharacterRange.test(char); // Allow letters numbers and khmer letters

        break;
      }

      case 'phone': {

        isValid = /^[0-9\-\/\\]+$/.test(char); // Default: numbers, -, /, \

        break;
      }

      case 'email': {

        isValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,4}$/.test(char); // Simple email form

        break;
      }

      case 'number': {

        isValid = /^[0-9.]+$/.test(char) && !(char === '.' && (this.ngControl.control?.value || '').includes('.')); // Allow numbers and only one decimal point

        break;
      }

      case 'description': {

        isValid = /^[a-zA-Z0-9\s.,!?;:]+$/.test(char) || this.khmerCharacterRange.test(char); // Allow letters, numbers, spaces, common punctuation and khmer charectors

        break;
      }

      case 'custom': {

        isValid = this.customCharacter && this.customCharacter.includes(char); // Add custom allowed character as needed

        break;
      }

      case 'regex': {

        isValid = this.customRegex ? new RegExp(this.customRegex).test(char) : false; // Allow following provided regex pattern

        break;
      }

      default:
        isValid = true;
    }

    if (!isValid) {

      event.preventDefault();
    }
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {

    if (this.validationType == 'disabled') {

      event.preventDefault();
    }
  }
}
