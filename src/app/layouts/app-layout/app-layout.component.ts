import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { SideBarMenu } from 'src/app/data/models/sidebar-menu.model';

@Component({
  selector: 'app-app-layout',
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.scss']
})
export class AppLayoutComponent implements OnInit {
  
  sideBarMenuItems: SideBarMenu[] = [];

  constructor(private router: Router) { }

  ngOnInit(): void {

    let url = this.router.url;
    let paths = url.split('/');

    if(paths.length > 1){

      let path = paths[1];
      
      switch (path) {

        // Application SideBar
        case 'application':
          this.sideBarMenuItems = SharedPreference.getAppSideBarMenuItems();
          break;

        // Sales & Marketing SideBar
        case 'sales-marketing':
          this.sideBarMenuItems = SharedPreference.getSalesMarketingSideBarMenuItems();
          break;

        // Miscellaneous SideBar
        case 'miscellaneous':
          this.sideBarMenuItems = SharedPreference.getMiscellaneousSideBarMenuItems();
          break;

        // Administrator SideBar
        case 'administrator':
          this.sideBarMenuItems = SharedPreference.getAdminSideBarMenuItems();
          break;
      
        // Default SideBar
        default:
          this.sideBarMenuItems = [];
          break;
      }
    }
  }
}
