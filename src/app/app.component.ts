import { Component, HostListener, Renderer2 } from '@angular/core';
import { ThemeService } from './data/services/theme.service';
import { PermissionService } from './data/services/permission.service';
import { LockScreenService } from './data/services/lock-screen.service';
import { SharedPreference } from './core/storages/shared-preference';
// import {OneSignalService} from "./data/services/one-signal.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {

  title = 'tl1system_fwf_logistics_angular';

  constructor(
    public themeService: ThemeService,
    private renderer: Renderer2,
    private permission: PermissionService,
    private lockScreenService: LockScreenService,
    // private oneSignalService: OneSignalService
  ) {

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

    if (navigation.type === 'navigate' || navigation.type === 'reload') {

      if (SharedPreference.isAuthenticated()) {

        this.permission.checkAuthentication();
      }
    }

    this.themeService.theme.subscribe((theme) => {

      this.renderer.setAttribute(document.body, 'data-bs-theme', theme.mode);
    });

    // this.oneSignalService.initialize()
  }

  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: Event) {

    event.preventDefault();
  }
}
