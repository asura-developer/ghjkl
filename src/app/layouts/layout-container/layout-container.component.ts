import { AfterContentInit, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { TabMenuItem } from 'src/app/data/models/tab-menu.model';
import { AppHomeComponent } from 'src/app/pages/app/app-home/app-home.component';
import { AdminHomeComponent } from 'src/app/pages/admin/admin-home/admin-home.component';
import { ComponentService } from 'src/app/data/services/component.service';
import lodash from 'lodash';
import { LayoutTabComponent } from '../layout-tab/layout-tab.component';
import { MiscellaneousHomeComponent } from 'src/app/pages/miscellaneous/miscellaneous-home/miscellaneous-home.component';
import { SalesMarketingHomeComponent } from 'src/app/pages/sales-marketing/sales-marketing-home/sales-marketing-home.component';

@Component({
  selector: 'app-layout-container',
  templateUrl: './layout-container.component.html',
  styleUrls: ['./layout-container.component.scss']
})
export class LayoutContainerComponent implements OnInit, AfterContentInit, OnDestroy {

  tabMenuItems: TabMenuItem[] = [];
  tabMenuServiceSubscribe: Subscription;
  tabMenuUpdatedServiceSubscribe: Subscription;
  contentInit: boolean = false;

  constructor(
      private tabMenuService: TabMenuService,
      private componentService: ComponentService,
      private router: Router
  ) {

    this.tabMenuUpdatedServiceSubscribe = this.tabMenuService.updatedSideBarTabMenu().subscribe(data => {

      let temp = this.tabMenuItems;
      
      let existTabIndex = this.tabExistTabByCode(temp, data?.code ?? null);

      if(existTabIndex && data.sideBarMenu && data.sideBarMenu.id) {

        this.tabMenuItems = this.tabSelectedIndexChanged(temp, existTabIndex);

        this.tabMenuItems[existTabIndex].id = data.sideBarMenu.id;
        this.tabMenuItems[existTabIndex].code = data.sideBarMenu.code;
        this.tabMenuItems[existTabIndex].title = data.sideBarMenu.code;
        this.tabMenuItems[existTabIndex].data = data.sideBarMenu.data;
      }
    });

    this.tabMenuServiceSubscribe = this.tabMenuService.generateSideBarTabMenu().subscribe(data => {

      if (this.contentInit && data) {

        let component = this.componentService.name(data.componentName);

        if (component) {

          let id: string = data.id ?? '';
          let code: string = data.code ?? (data.label ?? '');
          let temp = this.tabMenuItems;

          // let existTabIndex = this.tabExistTabByCode(temp, data.code);
          let existTabIndex = this.tabExistTabByID(temp, id);
          let selectedTab: boolean = false;

          if (!(data.isMultiple) && existTabIndex >= 0) selectedTab = true;

          // Exist and Selected Tab by Index
          if (selectedTab) {

            this.tabMenuItems = this.tabSelectedIndexChanged(temp, existTabIndex);

          } else {

            // Create new Tab
            temp.push({
              id: id,
              code: code,
              title: data.label ?? 'N/A',
              icon: 'bi bi-folder',
              component: component,
              data: data,
              isActive: true,
              isCloseable: true,
            });

            this.tabMenuItems = this.tabActiveConfig(temp);
          }
        }
      }
    });
  }

  tabOrderChanged(tabIds: string[]) {

    if (this.tabMenuItems && this.tabMenuItems.length > 1) {

      // Find index of each elements
      const orderIndexMap = tabIds.reduce((map, order, index) => {

        map[order] = index;

        return map;

      }, {});

      // Sort the data array
      this.tabMenuItems.sort((a, b) => {

        const aIndex = orderIndexMap[a.id];

        const bIndex = orderIndexMap[b.id];
        
        return aIndex - bIndex;
      });
    }
  }

  tabChanged(event: { tab: LayoutTabComponent, index: number }) {

    if(event.index >= 0){

      let temp = this.tabMenuItems;

      this.tabMenuItems = this.tabSelectedIndexChanged(temp, event.index);
    }
  }

  tabClose(event: any) {

    let temp = this.tabMenuItems;

    this.tabMenuItems = this.tabCloseClicked(temp, event.index);
  }

  tabCloseOther(tab: LayoutTabComponent) {

    if (tab && tab.id) {

      lodash.remove(this.tabMenuItems, item => item.id !== tab.id && item.id.startsWith("LST") && item.code !== 'APP-HOME' && item.code !== 'ADMIN-HOME' && item.code !== 'MISC-HOME' && item.code !== 'SMK-HOME');

      if (this.tabMenuItems && this.tabMenuItems.length > 0) {

        this.tabMenuItems.forEach(item => item.id === tab.id ? item.isActive = true : item.isActive = false);

      } else {

        this.tabMenuItems[0].isActive = true;
      }
    }
  }

  tabCloseToRight(event: any) {

    lodash.remove(this.tabMenuItems, (item, index) => index > event.index && item.id.startsWith("LST") && item.code !== 'APP-HOME' && item.code !== 'ADMIN-HOME' && item.code !== 'MISC-HOME' && item.code !== 'SMK-HOME');

    this.tabMenuItems.forEach(item => item.id === event.tab.id ? item.isActive = true : item.isActive = false);
  }

  tabCloseAll(event: boolean) {

    if (event) {

      lodash.remove(this.tabMenuItems, item => item.id.startsWith("LST") && item.code !== 'APP-HOME' && item.code !== 'ADMIN-HOME' && item.code !== 'MISC-HOME' && item.code !== 'SMK-HOME');

      if (this.tabMenuItems && this.tabMenuItems.length > 0) this.tabMenuItems.forEach((item, index) => index === this.tabMenuItems.length - 1 ? item.isActive = true : item.isActive = false);
    }
  }

  ngOnInit(): void {

    let url = this.router.url;
    let paths = url.split('/');

    if(paths.length > 1){

      let path = paths[1];

      switch (path) {

        // Application
        case 'application':
          this.tabMenuItems = [
            {
              id: "APP-HOME",
              code: "APP-HOME",
              title: 'Home',
              icon: 'bi bi-folder',
              component: AppHomeComponent,
              isActive: false,
              isCloseable: false
            }
          ];
          break;

        // Sales & Marketing
        case 'sales-marketing':
          this.tabMenuItems = [
            {
              id: "SMK-HOME",
              code: "SMK-HOME",
              title: 'Home',
              icon: 'bi bi-folder',
              component: SalesMarketingHomeComponent,
              isActive: false,
              isCloseable: false
            }
          ];
          break;

        // Miscellaneous
        case 'miscellaneous':
          this.tabMenuItems = [
            {
              id: "MISC-HOME",
              code: "MISC-HOME",
              title: 'Home',
              icon: 'bi bi-folder',
              component: MiscellaneousHomeComponent,
              isActive: false,
              isCloseable: false
            }
          ];
          break;

        // Administrator
        case 'administrator':
          this.tabMenuItems = [
            {
              id: "ADMIN-HOME",
              code: "ADMIN-HOME",
              title: 'Home',
              icon: 'bi bi-folder',
              component: AdminHomeComponent,
              isActive: false,
              isCloseable: false
            }
          ];
          break;

        // Default
        default:
          break;
      }
    }

    this.tabMenuItems = this.tabActiveConfig(this.tabMenuItems);
  }

  ngAfterContentInit(): void {

    this.contentInit = true;
  }

  ngOnDestroy(): void {

    this.tabMenuServiceSubscribe.unsubscribe();

    this.contentInit = false;
  }

  tabExistTabByCode(tabMenuItems: TabMenuItem[], code: string): any {

    let index;

    if(tabMenuItems && tabMenuItems.length > 0){

      tabMenuItems.forEach((element, ind) => {

        if(element.code != "" && element.code === code){

          index = ind;
          return;
        }
      });
    }

    return index;
  }

  tabExistTabByID(tabMenuItems: TabMenuItem[], id: string = ''): any {

    var index;

    if(tabMenuItems.length > 0){

      tabMenuItems.forEach((element, ind) => {

        if((element?.id ?? '') != '' && id != '' && element.id == id){

          index = ind;
          return;
        }
      });
    }

    return index;
  }

  tabActiveConfig(tabMenuItems: TabMenuItem[]): TabMenuItem[] {

    let activeTabs: any[] = [];

    tabMenuItems.forEach((tabMenuItem, index) => {

      if(tabMenuItem.isActive) {

        activeTabs.push({tab: tabMenuItem, index: index});
      }
    });

    if(activeTabs.length > 1) {

      // Un-Active all Tabs
      tabMenuItems.forEach(tabMenuItem => { tabMenuItem.isActive = false; });

      // Set Tab Active by Last Index
      tabMenuItems[activeTabs[activeTabs.length - 1].index].isActive = true;

    } else {

      tabMenuItems[0].isActive = true;
    }

    return tabMenuItems;
  }

  tabSelectedIndexChanged(tabMenuItems: TabMenuItem[], tabMenuIndex: number): TabMenuItem[] {

    if(tabMenuItems.length > 0 && tabMenuIndex >= 0 && tabMenuIndex < tabMenuItems.length) {

      // if current selected nothing change
      if(tabMenuItems[tabMenuIndex].isActive) return tabMenuItems;

      // reset and re-active for new selected
      tabMenuItems.forEach(tab => { tab.isActive = false; });
      
      tabMenuItems[tabMenuIndex].isActive = true;
    }

    return tabMenuItems;
  }

  tabCloseClicked(tabMenuItems: TabMenuItem[], tabMenuIndex: number): TabMenuItem[] {

    if(tabMenuItems.length > 1 && tabMenuIndex >= 0 && tabMenuIndex < tabMenuItems.length) {

      let closedOnActive: boolean = false;

      if(tabMenuIndex > 0 && tabMenuItems[tabMenuIndex].isActive) closedOnActive = true;

      // Remove Tab by Index
      tabMenuItems.splice(tabMenuIndex, 1);

      // Tab Re-Active by Before Current Tab
      if(closedOnActive) tabMenuItems[tabMenuIndex - 1].isActive = true;
    }

    return tabMenuItems;
  }
}
