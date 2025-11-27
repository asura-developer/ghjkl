import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { SystemFunction } from 'src/app/data/models/system-function';
import { AuthService } from 'src/app/data/services/auth.service';
import { SystemFunctionService } from 'src/app/data/services/system-function.service';
import { ChangePasswordModalComponent } from 'src/app/pages/account/change-password-modal/change-password-modal.component';
import { NgxSpinnerService } from "ngx-spinner";
import { CookieService } from 'ngx-cookie-service';
import { LanguageService } from 'src/app/data/services/language.service';
import { aesEncrypt } from 'src/app/core/helpers/aes-encryption.helper';
import { UserAuthProfile } from 'src/app/data/models/user-auth.model';
import { Theme } from 'src/app/data/models/app.model';
import { ThemeService } from 'src/app/data/services/theme.service';
import { LockScreenService } from 'src/app/data/services/lock-screen.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  loginForm!: UntypedFormGroup;
  submitted = false;
  fieldTextType!: boolean;
  errorMessage: any = '';
  username: string = '';
  password: string = '';
  flagvalue: any;
  langCode: any;
  langTitle: any;
  cookieValue: any;
  valueset: any;
  theme: Theme = { mode: 'light' };

  constructor(
    public _cookiesService: CookieService,
    private formBuilder: UntypedFormBuilder,
    private router: Router,
    private authService: AuthService,
    private systemFunctionService: SystemFunctionService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    public languageService: LanguageService,
    public themeService: ThemeService,
    private lockScreenService: LockScreenService
  ) { }

  /**
  * Language Listing
  */
  listLang = [
    { text: 'English', flag: 'assets/images/flags/us.jpg', lang: 'en', code: 'ENG' },
    { text: 'ភាសាខ្មែរ', flag: 'assets/images/flags/km.svg', lang: 'km', code: 'KHM' },
    { text: '中文', flag: 'assets/images/flags/zh.png', lang: 'zh', code: 'CHN' },
  ];

  ngOnInit(): void {

    SharedPreference.removeAuth();

    //Validation Set
    // this.loginForm = this.formBuilder.group({
    //   username: ['admin', [Validators.required]],
    //   password: ['123456', [Validators.required]],
    // });
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });

    // Cookies wise Language set
    this.cookieValue = this._cookiesService.get('lang');
    const val = this.listLang.filter(x => x.lang === this.cookieValue);

    if (val.length === 0) {
      if (this.flagvalue === undefined) { 
        this.langCode = 'ENG';
        this.langTitle = 'English';
        this.valueset = 'assets/images/flags/us.jpg';
      }
    } else {
      this.langCode = val.map(element => element.code);
      this.langTitle = val.map(element => element.text);
      this.flagvalue = val.map(element => element.flag);
    }

    this.themeService.theme.subscribe((theme) => {

      this.theme = theme;
    });
  }

  // convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }

  /**
   * Form submit
   */
  async onSubmit() {

    // Clear Auth
    SharedPreference.clear();

    this.submitted = true;

    // stop here if form is invalid
    if (this.loginForm.invalid) { return; }

    this.spinner.show();
    const username = this.loginForm.value.username;
    const password = this.loginForm.value.password;

    const params = { username, password, sysCode: 'SYS', onlyExtend: false };
    const data = aesEncrypt(params);

    this.authService.login({ data }).subscribe({
      
      next: (res: any) => {

        this.errorMessage = null;
        let forceChangePassword = res?.auth?.forceChangePassword ?? 1;
        let passwordExpired = res?.auth?.passwordExpired ?? 1;
        
        if (forceChangePassword == 1 || passwordExpired == 1) {

          this.spinner.hide();

          this.openModal();

        } else {

          this.systemFunctionService.systemFunction().subscribe({

            next: (res: any) => {

              if (res.success) {

                let data = res.payload.data ?? [];

                this.lockScreenService.unlockScreen();

                this.authService.profile({}).subscribe({

                  next: (res: any) => {
            
                    if (res.success) {
                      
                      this.lockScreenService.sendMessage({ type: 'reload' });
            
                      const profile: UserAuthProfile = res.payload;

                      this.authService.setProfile(profile);
                    }
                  },
                  error: (err: ResponseError) => {
            
                    this.errorMessage = err.message;
                  }
                });

                SharedPreference.setSystemFunctions(data as SystemFunction[]);

                this.router.navigate(['/']);
                
                this.spinner.hide();
              }
            },
            error: (err: ResponseError) => {
              this.spinner.hide();
            }
          });
        }
      },
      error: (err: ResponseError) => {

        this.spinner.hide();
        this.errorMessage = err?.message ?? null;
      }
    });
  }

  /**
   * Password Hide/Show
   */
  toggleFieldTextType() {
    this.fieldTextType = !this.fieldTextType;
  }

  openModal() {

    const modalRef = this.modalService.open(ChangePasswordModalComponent, { backdrop: 'static', size: 'sm' });
  }

  /**
  * Language Value Set
  */
  setLanguage(text: string, lang: string, flag: string, code: string) {

    const body = document.body;
    body.classList.remove('en', 'km', 'zh'); // Remove existing language classes
    body.classList.add(lang); // Add new language class

    this.cookieValue = lang;
    this.flagvalue = flag;
    this.langCode = code;
    this.langTitle = text; 
    this.languageService.setLanguage(lang);
  }
}
