import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CookieService } from 'ngx-cookie-service';

@Injectable({ providedIn: 'root' })
export class LanguageService {

  // Supported languages
  public readonly languages: string[] = ['en', 'km', 'zh'];

  constructor(public translate: TranslateService, private cookieService: CookieService) {

    // Add supported languages to TranslateService
    this.translate.addLangs(this.languages);

    const browserLang = this.cookieService.check('lang') ? this.cookieService.get('lang') : this.translate.getBrowserLang();

    this.translate.use(this.validateLanguage(browserLang) ? browserLang : 'en');

    const body = document.body;
    body.classList.remove('en', 'km', 'zh'); // Remove existing language classes
    body.classList.add(this.validateLanguage(browserLang) ? browserLang : 'en'); // Add new language class
  }

  /**
   * Set the application's language and save it to a cookie.
   */
    public setLanguage(lang: string): void {

      if (this.validateLanguage(lang)) {

        this.translate.use(lang);

        this.cookieService.set('lang', lang);

      } else {

        console.warn(`Invalid language code: ${lang}`);
      }
    }

  /**
   * Validate if the given language code is supported.
   */
  private validateLanguage(lang: string): boolean {

    return this.languages.includes(lang);
  }
}
