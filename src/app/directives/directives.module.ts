import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputValidatorDirective } from './input-validator/input-validator.directive';

@NgModule({
  declarations: [
    InputValidatorDirective
  ],
  imports: [
    CommonModule
  ],
  exports: [
    InputValidatorDirective
  ]
})
export class DirectivesModule { }
