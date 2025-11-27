import {Component, ElementRef, HostListener, inject, OnInit, PLATFORM_ID, ViewChild} from '@angular/core';
import { UsageHistories } from './usage-history';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { SideBarMenu } from 'src/app/data/models/sidebar-menu.model';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { PermissionService } from 'src/app/data/services/permission.service';
import {ThemeService} from "../../../data/services/theme.service";
import {Theme} from "../../../data/models/app.model";
import {isPlatformBrowser} from "@angular/common";

@Component({
  selector: 'app-app-home',
  templateUrl: './app-home.component.html',
  styleUrls: ['./app-home.component.scss']
})
export class AppHomeComponent implements OnInit {

  @ViewChild('printArea') printArea: ElementRef;
  platform: Object = inject(PLATFORM_ID);
  theme: Theme = { mode: 'light' };
  height: string = (window.innerHeight - 260) / 3 + 'px';
  columnHeight: string = (window.innerHeight - 260) / 2 + 4 + 'px';
  total: number = 0;
  currentPage: number = 0;
  lastPage: number = 0;
  perPage: number = 0;
  printData: any[] = [];
  companyInfo: any = {};
  showNavigationArrows: any;
  showNavigationIndicators: any;
  appMenuItems: SideBarMenu[];
  smkMenuItems: SideBarMenu[];
  miscMenuItems: SideBarMenu[];
  adminMenuItems: SideBarMenu[];
  last12MonthUsages = UsageHistories;

  constructor(
    private tabMenuService: TabMenuService,
    private permission: PermissionService,
    private themeService: ThemeService,
  ) {

    if (isPlatformBrowser(this.platform)) {

      this.themeService.theme.subscribe(theme => this.theme = theme);
    }


  }

  @HostListener('window:resize', ['$event'])
	onResize(event: any) {

		let grid_height = (window.innerHeight - 280) / 3;

    let columnHeight = (window.innerHeight - 280) / 2 + 4;

		if (grid_height <= 350) { grid_height = 350; }

		this.height = grid_height + 'px';

    this.columnHeight = columnHeight + 'px';
	}


  ngOnInit(): void {

    const excludeCodes = ["APP-HOME", "SMK-HOME", "MISC-HOME", "ADMIN-HOME", "APP-BACK", "MCLLAYOUT", "ADMLAYOUT", "SMKLAYOUT", "LSTCSA"];

    this.appMenuItems = SharedPreference.getAppSideBarMenuItems()?.filter(item => !excludeCodes.includes(item.code) && !item.isTitle);

    this.smkMenuItems = SharedPreference.getSalesMarketingSideBarMenuItems()?.filter(item => !excludeCodes.includes(item.code) && !item.isTitle);

    this.miscMenuItems = SharedPreference.getMiscellaneousSideBarMenuItems()?.filter(item => !excludeCodes.includes(item.code) && !item.isTitle);

    this.adminMenuItems = SharedPreference.getAdminSideBarMenuItems()?.filter(item => !excludeCodes.includes(item.code) && !item.isTitle);
  }

  accessMenuAction(sidebarMenu: SideBarMenu) {

    switch(sidebarMenu.code) {

      case "DASHBOARD":

        this.tabMenuService.createLocalSideBarTabMenu(sidebarMenu);
        break;

      case "CALENDAR":

        this.tabMenuService.createLocalSideBarTabMenu(sidebarMenu);
        break;

        case "LSTSHP":

        if (!this.permission.canPerformAction(["NEWSHP"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.shipment());
        break;

      case "LSTCSM":

        if (!this.permission.canPerformAction(["NEWCSM"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.customer());
        break;

      case "LSTQTT":

        if (!this.permission.canPerformAction(["NEWQTT"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.quotation());
        break;

      case "LSTAGN":

        if (!this.permission.canPerformAction(["NEWAGN"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.agent());
        break;

      case "LSTCMD":

        if (!this.permission.canPerformAction(["NEWCMD"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.commodity());
        break;

      case "LSTCMT":

        if (!this.permission.canPerformAction(["NEWCMT"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.commodityType());
        break;

      case "LSTCHP":

        if (!this.permission.canPerformAction(["NEWCHP"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.checkpoint());
        break;

      case "LSTCSE":

        if (!this.permission.canPerformAction(["NEWCSE"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.customerSector());
        break;

      case "LSTUAU":

        if (!this.permission.canPerformAction(["NEWUAU"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyUser());
        break;

      case "LSTBRN":

        if (!this.permission.canPerformAction(["NEWBRN"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyBranch());
        break;

      case "LSTSIT":

        if (!this.permission.canPerformAction(["NEWSIT"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.site());
        break;

      case "LSTSLG":

        if (!this.permission.canPerformAction(["NEWSLG"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.salesGroup());
        break;

      case "LSTSLT":

        if (!this.permission.canPerformAction(["NEWSLT"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.salesTeam());
        break;

      case "LSTSLM":

        if (!this.permission.canPerformAction(["NEWSLM"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.salesman());
        break;

      case "LSTFRC":

        if (!this.permission.canPerformAction(["NEWFRC"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.freightCardCreate());
        break;

      case "LSTSCHG":

        if (!this.permission.canPerformAction(["NEWSCHG"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.shipmentChargeable());
        break;

      case "LSTMBR":

        if (!this.permission.canPerformAction(["NEWMBR"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyUserMobileRole());
        break;

      case "LSTSSR":

        if (!this.permission.canPerformAction(["NEWSSR"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyUserSystemRole());
        break;

      case "LSTCTR":

        if (!this.permission.canPerformAction(["NEWCTR"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.country());
        break;

      case "LSTPRV":

        if (!this.permission.canPerformAction(["NEWPRV"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.province());
        break;

      case "LSTDST":

        if (!this.permission.canPerformAction(["NEWDST"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.district());
        break;

      case "LSTCOM":

        if (!this.permission.canPerformAction(["NEWCOM"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.commune());
        break;

      case "LSTVLG":

        if (!this.permission.canPerformAction(["NEWVLG"])) return;

        this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.village());
        break;

      default:
        break;
    }
  }
}
