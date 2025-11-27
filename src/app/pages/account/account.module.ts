import { NgModule } from '@angular/core';
import { NgbCarouselModule, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgxLoadingModule } from "ngx-loading";
import { ChangePasswordModalComponent } from './change-password-modal/change-password-modal.component';
import { ComponentsModule } from 'src/app/components/components.module';
import { TranslateModule } from '@ngx-translate/core';
import { LoginComponent } from './login/login.component';
import { LockScreenModalComponent } from './lock-screen-modal/lock-screen-modal.component';

@NgModule({
  declarations: [
    LoginComponent,
    ChangePasswordModalComponent,
    LockScreenModalComponent
  ],
  imports: [
    NgbDropdownModule,
    TranslateModule,
    CommonModule,
    ComponentsModule,
    NgbCarouselModule,
    ReactiveFormsModule,
    FormsModule,
    NgxLoadingModule.forRoot({})
  ],
  exports: [
    ChangePasswordModalComponent,
  ]
})
export class AccountModule { }
