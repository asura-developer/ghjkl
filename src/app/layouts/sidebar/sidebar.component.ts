import { Component, OnInit, ViewChild, ElementRef, Input, HostListener, OnDestroy, AfterViewInit, Output } from '@angular/core';
import MetisMenu from 'metismenujs';
import { Router, NavigationEnd } from '@angular/router';

import { TranslateService } from '@ngx-translate/core';
import { SideBarMenu } from 'src/app/data/models/sidebar-menu.model';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { ComponentPortal, Portal } from '@angular/cdk/portal';
import { SingleImageUploadComponent } from 'src/app/components/single-image-upload/single-image-upload.component';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})

/**
 * Sidebar Component
 */
export class SidebarComponent implements OnInit, AfterViewInit {

  @ViewChild('verticalMenu') verticalMenu: ElementRef;
  @ViewChild('sideMenu') sideMenu!: ElementRef;

  @Input() sideBarMenuItems: SideBarMenu[] = [];
  @Input() panelVisible!: Observable<boolean>;

  menu: any;

  isPanelVisible$ = new BehaviorSubject<boolean>(false);
  panelHeight: string;
  panelWidth: string;

  // Create Panel Component to Render on Panel Portal
  activePanelPortal: Portal<any>;
  uploadImagePanel: ComponentPortal<SingleImageUploadComponent>; // Declare component panel sample

  panelPositions: any = [
    {
      originX: 'end',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'center'
    }
  ];

  constructor(
    private router: Router,
    private tabMenuService: TabMenuService,
    public translate: TranslateService,
  ) {
    this.translate.setDefaultLang('km');
    this.router.events.forEach((event) => {
      if (event instanceof NavigationEnd) {
        this._activateMenuDropdown();
      }
    });
  }


  @HostListener('window:resize', ['$event'])
  onResize(event: any) {

    this.getPanelSize();
  }

  getPanelSize() {
    
    this.isPanelVisible$.next(false);

    const width = window.innerWidth;
    const height = window.innerHeight;

    // Check screen size
    if (width > 1200) {

      // Extra Large 50% of content width
      this.panelWidth = ((width - this.verticalMenu.nativeElement.offsetWidth) * 0.5) + 'px';
      this.panelHeight = (height - 54) + 'px';

    } else if (width >= 992) {

      // Large 70% of content width
      this.panelWidth = ((width - this.verticalMenu.nativeElement.offsetWidth) * 0.7) + 'px';
      this.panelHeight = (height - 54) + 'px';

    } else if (width >= 768) {

      // Medium 80% of content width
      this.panelWidth = ((width - this.verticalMenu.nativeElement.offsetWidth) * 0.8) + 'px';
      this.panelHeight = (height - 54) + 'px';

    } else if (width >= 576) {

      // Small 90% of content width
      this.panelWidth = ((width - this.verticalMenu.nativeElement.offsetWidth) * 0.9) + 'px';
      this.panelHeight = (height - 54) + 'px';

    } else {

      // X-Small 100% of content width
      this.panelWidth = (width - this.verticalMenu.nativeElement.offsetWidth) + 'px';
      this.panelHeight = (height - 54) + 'px';
    }
  }

  backdropClick() {

    this.isPanelVisible$.next(false);
  }
  
  menuDoubleClick(sideBarMenu: SideBarMenu) {

    // Switch panel component based on listing code authority
    switch(sideBarMenu.code) {

      case 'LSTEMA':

        this.isPanelVisible$.next(!this.isPanelVisible$.getValue());

        if (!this.uploadImagePanel) {

          // this.uploadImagePanel = new ComponentPortal(SingleImageUploadComponent);
          // this.activePanelPortal = this.uploadImagePanel;
        } else {

          this.activePanelPortal = this.uploadImagePanel;
        }
        break;

      default:

        this.activePanelPortal = null;
        this.isPanelVisible$.next(false);
        break;
    }
  }

  ngOnInit(): void {

    this.panelVisible.subscribe((visible) => {

      this.isPanelVisible$.next(visible);
    });
  }

  /***
   * Activate drop down set
   */
  ngAfterViewInit() {
    
    this.menu = new MetisMenu('#side-menu');

    this._activateMenuDropdown();
    this.getPanelSize();
  }

  /**
   * Returns true or false if given menu item has child or not
   * @param item menuItem
   */
  hasItems(item: SideBarMenu) {
    return item.subItems !== undefined ? item.subItems.length > 0 : false;
  }

  /**
   * remove active and mm-active class
   */
  _removeAllClass(className: any) {
    const els = document.getElementsByClassName(className);
    while (els[0]) {
      els[0].classList.remove(className);
    }
  }

  /**
   * Activate the parent dropdown
   */
  _activateMenuDropdown() {
    this._removeAllClass('mm-active');
    this._removeAllClass('mm-show');
    const links: any = document.getElementsByClassName('side-nav-link-ref');
    let menuItemEl = null;
    // tslint:disable-next-line: prefer-for-of
    const paths = [];
    for (let i = 0; i < links.length; i++) {
      paths.push(links[i]['pathname']);
    }
    var itemIndex = paths.indexOf(window.location.pathname);
    if (itemIndex === -1) {
      const strIndex = window.location.pathname.lastIndexOf('/');
      const item = window.location.pathname.substr(0, strIndex).toString();
      menuItemEl = links[paths.indexOf(item)];
    } else {
      menuItemEl = links[itemIndex];
    }


    if (menuItemEl) {
      menuItemEl.classList.add('active');
      const parentEl = menuItemEl.parentElement;
      if (parentEl) {
        parentEl.classList.add('mm-active');
        const parent2El = parentEl.parentElement.closest('ul');
        if (parent2El && parent2El.id !== 'side-menu') {
          parent2El.classList.add('mm-show');
          const parent3El = parent2El.parentElement;
          if (parent3El && parent3El.id !== 'side-menu') {
            parent3El.classList.add('mm-active');
            const childAnchor = parent3El.querySelector('.has-arrow');
            const childDropdown = parent3El.querySelector('.has-dropdown');
            if (childAnchor) {
              childAnchor.classList.add('mm-active');
            }
            if (childDropdown) {
              childDropdown.classList.add('mm-active');
            }
            const parent4El = parent3El.parentElement;
            if (parent4El && parent4El.id !== 'side-menu') {
              parent4El.classList.add('mm-show');
              const parent5El = parent4El.parentElement;
              if (parent5El && parent5El.id !== 'side-menu') {
                parent5El.classList.add('mm-active');
                const childanchor = parent5El.querySelector('.is-parent');
                if (childanchor && parent5El.id !== 'side-menu') {
                  childanchor.classList.add('mm-active');
                }
              }
            }
          }
        }
      }
    }
  }

  tabMenu(sideBarMenuItem: SideBarMenu) {

    // If sideBar Menu is Back to Application
    if (sideBarMenuItem.isBack) return;

    this.tabMenuService.createSideBarTabMenu(sideBarMenuItem);
  }
}
