import { Injectable } from '@angular/core';
import { MenuFunction } from '../models/menu-function.model';
import { SideBarMenu } from '../models/sidebar-menu.model';
import { SystemFunction } from '../models/system-function';
import { SidebarLinkService } from './sidebar-link.service';

@Injectable({
  providedIn: 'root'
})
export class SidebarFunctionService {

  constructor(private linkService: SidebarLinkService) { }

  // Application Layout
  configAppSideBarMenuItems(funs: SystemFunction[]): SideBarMenu[] {

    let sideBarMenuItems: SideBarMenu[] = [];

    sideBarMenuItems = this.renderHomeMenuItem(sideBarMenuItems, 'bi bi-house-door', true, 'APP-HOME', 'Home', '/application', 'AppHomeComponent');

    sideBarMenuItems = this.renderHomeMenuItem(sideBarMenuItems, 'bi bi-graph-up-arrow', false, 'DASHBOARD', 'Dashboard', '/application', 'AppDashboardComponent');

    sideBarMenuItems = this.renderHomeMenuItem(sideBarMenuItems, 'bi bi-calendar3-week', false, 'CALENDAR', 'Calendar', '/application', 'CalendarComponent');

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Shipment", [

      { functionCode: "LSTSHP", icon: "bi bi-truck", isMultiple: false, componentName: 'ShipmentListComponent' },
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, 'Customer', [

      { functionCode: "LSTCSM", icon: "bi bi-person", isMultiple: false, componentName: 'CustomerListComponent' },
      { functionCode: "LSTQTT", icon: "bi bi-receipt", isMultiple: false, componentName: 'QuotationListComponent' },
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, 'Agent', [

      { functionCode: "LSTAGN", icon: "bi bi-person-up", isMultiple: false, componentName: 'AgentListComponent' },
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, 'Layout', [

      { functionCode: "SMKLAYOUT", icon: "bi bi-shop", isMultiple: false, componentName: 'PageContainerComponent' },
      { functionCode: "MCLLAYOUT", icon: "bi bi-layout-wtf", isMultiple: false, componentName: 'PageContainerComponent' },
      { functionCode: "ADMLAYOUT", icon: "bi bi-gear-wide-connected", isMultiple: false, componentName: 'PageContainerComponent' }
    ]);

    return sideBarMenuItems;
  }

  // Sales & Marketing Layout
  configSalesMarketingSideBarMenuItems(funs: SystemFunction[]): SideBarMenu[] {

    let sideBarMenuItems: SideBarMenu[] = [];

    sideBarMenuItems = this.renderHomeMenuItem(sideBarMenuItems, 'bi bi-house-door', true, "SMK-HOME", "Home", "/sales-marketing", "SalesMarketingHomeComponent");

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Sales", [

      { functionCode: "LSTSLG", icon: "bi bi-diagram-3", isMultiple: false, componentName: 'SalesGroupListComponent' },
      { functionCode: "LSTSLT", icon: "bi bi-people", isMultiple: false, componentName: 'SalesTeamListComponent' },
      { functionCode: "LSTSLM", icon: "bi bi-person", isMultiple: false, componentName: 'SalesmanListComponent' },
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Freight", [

      { functionCode: "LSTFRC", icon: "bi bi-card-heading", isMultiple: false, componentName: 'FreightCardListComponent' }
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Chargeable", [

      { functionCode: "LSTSCHG", icon: "bi bi-cash-coin", isMultiple: false, componentName: 'ShipmentChargeableListComponent' }
    ]);

    // Back to Application
    sideBarMenuItems = this.backApplicationMenu(sideBarMenuItems);

    return sideBarMenuItems;
  }

  // Miscellaneous Layout
  configMiscellaneousSideBarMenuItems(funs: SystemFunction[]): SideBarMenu[] {

    let sideBarMenuItems: SideBarMenu[] = [];

    sideBarMenuItems = this.renderHomeMenuItem(sideBarMenuItems, 'bi bi-house-door', true, "MISC-HOME", "Home", "/miscellaneous", "MiscellaneousHomeComponent");

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Commodity", [

      { functionCode: "LSTCMT", icon: "bi bi-window-dock", isMultiple: false, componentName: 'CommodityTypeListComponent' },
      { functionCode: "LSTCMD", icon: "bi bi-ui-checks-grid", isMultiple: false, componentName: 'CommodityListComponent' }
    ]);

    sideBarMenuItems=  this.renderMenuItems(funs, sideBarMenuItems, true, "Check Point",[
      { functionCode: "LSTCHP", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'CheckPointListComponent' },
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Customer", [

      { functionCode: "LSTCSE", icon: "bi bi-diagram-3", isMultiple: false, componentName: 'CustomerSectorListComponent' }
    ]);

    // Back to Application
    sideBarMenuItems = this.backApplicationMenu(sideBarMenuItems);

    return sideBarMenuItems;
  }

  // Administrator Layout
  configAdminSideBarMenuItems(funs: SystemFunction[]): SideBarMenu[] {

    let sideBarMenuItems: SideBarMenu[] = [];

    sideBarMenuItems = this.renderHomeMenuItem(sideBarMenuItems, 'bi bi-house-door', true, "ADMIN-HOME", "Home", "/administrator", "AdminHomeComponent");

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Authentication", [

      { functionCode: "LSTUAU", icon: "bi bi-person-gear", isMultiple: false, componentName: 'CompanyUserListComponent' },
      { functionCode: "LSTBRN", icon: "bi bi-diagram-2", isMultiple: false, componentName: 'CompanyBranchListComponent' },
      { functionCode: "LSTSIT", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'SiteListComponent' }
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Security", [

      { functionCode: "LSTCSA", icon: "bi bi-sliders", isMultiple: false, componentName: 'CompanySystemAuthorityListComponent' },
      { functionCode: "LSTSSR", icon: "bi bi-building-gear", isMultiple: false, componentName: 'CompanyUserSystemRoleListComponent' },
      { functionCode: "LSTMBR", icon: "bi bi-phone-flip", isMultiple: false, componentName: 'CompanyUserMobileRoleListComponent' }
    ]);

    sideBarMenuItems = this.renderMenuItems(funs, sideBarMenuItems, true, "Location", [

      { functionCode: "LSTCTR", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'CountryListComponent' },
      { functionCode: "LSTPRV", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'ProvinceListComponent' },
      { functionCode: "LSTDST", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'DistrictListComponent' },
      { functionCode: "LSTCOM", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'CommuneListComponent' },
      { functionCode: "LSTVLG", icon: "bi bi-geo-alt", isMultiple: false, componentName: 'VillageListComponent' },
    ]);

    // Back to Application
    sideBarMenuItems = this.backApplicationMenu(sideBarMenuItems);

    return sideBarMenuItems;
  }

  renderHomeMenuItem(menuItems: SideBarMenu[], icon: string, isTitle: boolean, code: string, title: string, link: string, componentName: string): SideBarMenu[] {

    if (isTitle) { menuItems.push({ id: code, code: code, label: title, isTitle: true, componentName: componentName }); }

    menuItems.push({ id: code, code: code, label: title ? title : 'Home', icon: icon, link: this.linkService.path(link), isMultiple: false, componentName: componentName });

    return menuItems;
  }

  renderMenuItems(funs: SystemFunction[], menuItems: SideBarMenu[], isTitle: boolean, title: string, codes: MenuFunction[]): SideBarMenu[] {

    let createTitle: boolean = false;

    if (funs.length > 0 && codes.length > 0) {

      const result = codes.filter((value, index, array) => index == array.findIndex(item => item.functionCode == value.functionCode));

      result.forEach((menuItem: MenuFunction) => {

        if (menuItem.isSubItem && menuItem.data && menuItem.data.length > 0 && menuItem.functionMenuTitle != "") {

          var canCreateSubMenuItem: SideBarMenu[] = [];

          menuItem.data.forEach((subItem: MenuFunction) => {

            if (subItem.functionCode) {

              let fun: SystemFunction = this.existMenuFunction(funs, menuItems, subItem.functionCode);

              if (fun) {

                canCreateSubMenuItem.push(
                  {
                    parentId: menuItem.functionCode,

                    id: fun.systemAuthorityCode,
                    code: fun.systemAuthorityCode,
                    label: fun.title ?? fun.systemAuthorityCode,
                    link: this.linkService.path(fun.systemAuthorityCode),

                    icon: subItem.icon,
                    componentName: subItem.componentName,
                    isMultiple: subItem.isMultiple
                  }
                );
              }
            }
          });

          if (canCreateSubMenuItem.length > 0) {

            // Create Title
            if (isTitle && !createTitle) { menuItems.push({ id: "", code: "", label: title, isTitle: true, componentName: "" }); createTitle = true; }

            // Create Parent for Sub-Menu
            menuItems.push({
              id: menuItem.functionCode,
              code: menuItem.functionCode,
              label: menuItem.functionMenuTitle ?? menuItem.functionCode,
              link: '',

              icon: menuItem.icon,
              componentName: '',
              subItems: canCreateSubMenuItem
            });
          }
        }
        else {

          let fun: SystemFunction = this.existMenuFunction(funs, menuItems, menuItem.functionCode);

          if (fun) {

            // Create Title
            if (isTitle && !createTitle) { menuItems.push({ id: "", code: "", label: title, isTitle: true, componentName: "" }); createTitle = true; }

            menuItems.push({
              id: fun.systemAuthorityCode,
              code: fun.systemAuthorityCode,
              label: fun.title ?? fun.systemAuthorityCode,
              link: this.linkService.path(fun.systemAuthorityCode),

              icon: menuItem.icon,
              componentName: menuItem.componentName,
              isMultiple: menuItem.isMultiple
            });
          }
        }
      });
    }

    return menuItems;
  }

  backApplicationMenu(menuItems: SideBarMenu[]): SideBarMenu[] {

    menuItems.push({ id: "APP-BACK", isTitle: true, code: 'APP-BACK', label: "Application", componentName: "" });
    menuItems.push({ id: "APP-BACK", isTitle: false, code: 'APP-BACK', label: "Application", icon: "bi bi-arrow-left", link: "/application", isBack: true, componentName: "" });

    return menuItems;
  }

  existMenuFunction(funs: SystemFunction[], menuItems: SideBarMenu[], code: string): any {

    var exist: any;

    funs.forEach((fun: SystemFunction) => {


      let existInMenu: boolean = false;

      if (fun.systemAuthorityCode == code) {

        if (menuItems.length > 0) {

          // Check in Menu
          menuItems.forEach(menuItem => {

            if (!existInMenu) {
              if (menuItem.id == fun.systemAuthorityCode) { existInMenu = true; return; }
            }
          });

          // Check in Sub-Menu
          if (!existInMenu) {

            menuItems.forEach(menuItem => {

              if (menuItem.subItems && menuItem.subItems.length > 0) {

                menuItem.subItems.forEach((subItem: SideBarMenu) => {

                  if (!existInMenu) { if (subItem.id == fun.systemAuthorityCode) { existInMenu = true; return; } }
                });
              }
            });
          }
        }

        if (!existInMenu) {

          exist = fun;
          return;
        }
      }
    });

    return exist;
  }
}
