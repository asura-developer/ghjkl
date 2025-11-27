import { Injectable, Renderer2 } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { Theme } from '../models/app.model';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  private themeSubject = new BehaviorSubject<Theme>({ mode: 'light' });

  public theme = this.themeSubject.asObservable();

  constructor() {

    const storedTheme = SharedPreference.getTheme();

    if (storedTheme) {

      this.setTheme(storedTheme);
    }
  }

  getTheme(): Theme {

    return SharedPreference.getTheme() ?? { mode: 'light' };
  }

  setTheme(theme: Theme): void {

    SharedPreference.setTheme(theme);
    
    this.themeSubject.next(theme);
  }

  toggleTheme() {

    const currentTheme = this.themeSubject.value.mode;

    this.setTheme({ mode: currentTheme === 'light' ? 'dark' : 'light' });
  }

  getSystemTheme(): Theme {

    const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)');

    return { mode: isDarkMode.matches ? 'dark' : 'light' };
  }
}
