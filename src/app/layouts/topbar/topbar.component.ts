import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { hasRequiredAuthority } from 'src/app/core/helpers/authority.helper';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { Theme } from 'src/app/data/models/app.model';
import { FEMALE_ICON_PATH, MALE_ICON_PATH } from 'src/app/data/models/constants/app-default-value.const';
import { FileManager } from 'src/app/data/models/file-manager.model';
import { SideBarMenu } from 'src/app/data/models/sidebar-menu.model';
import { SystemFunction } from 'src/app/data/models/system-function';
import { AuthService } from 'src/app/data/services/auth.service';
import { LanguageService } from 'src/app/data/services/language.service';
import { LockScreenService } from 'src/app/data/services/lock-screen.service';
import { SidebarFunctionService } from 'src/app/data/services/sidebar-function.service';
import { SidebarLinkService } from 'src/app/data/services/sidebar-link.service';
import { SystemFunctionService } from 'src/app/data/services/system-function.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { ThemeService } from 'src/app/data/services/theme.service';
import { ChangePasswordModalComponent } from 'src/app/pages/account/change-password-modal/change-password-modal.component';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {

  appSearch: string;
  mode: string | undefined;
  element: any;
  flagvalue: any;
  langCode: any;
  cookieValue: any;
  countryName: any;
  valueset: any;
  auth?: any;
  profileName?: string;
  theme: Theme = { mode: 'light' };
  profileImage: FileManager;

  constructor(
    public languageService: LanguageService,
    public _cookiesService: CookieService,
    private authService: AuthService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private systemFunctionService: SystemFunctionService,
    private toastr: ToastrService,
    private sidebarFunctionService: SidebarFunctionService,
    public themeService: ThemeService,
    private lockScreenService: LockScreenService,
    private tabMenuService: TabMenuService,
    private sidebarLinkService: SidebarLinkService
  ) {

    this.auth = SharedPreference.getAuth();
    this.profileName = this.auth.account?.username ?? 'N/A';
  }

  /**
   * Language Listing
   */
  listLang = [
    { text: 'ភាសាខ្មែរ', flag: 'assets/images/flags/km.svg', lang: 'km', code: 'KHM' },
    { text: 'English', flag: 'assets/images/flags/us.jpg', lang: 'en', code: 'ENG' },
    { text: '中文', flag: 'assets/images/flags/zh.png', lang: 'zh', code: 'CHN' }
  ];

  @Output() settingsButtonClicked = new EventEmitter();
  @Output() mobileMenuButtonClicked = new EventEmitter();

  layoutMode!: string;

  ngOnInit(): void {

    this.element = document.documentElement;

    this.cookieValue = this._cookiesService.get('lang');

    const val = this.listLang.filter(x => x.lang === this.cookieValue);

    this.countryName = val.map(element => element.text);

    if (val.length === 0) {

      if (this.flagvalue === undefined) {

        this.langCode = 'ENG';

        this.valueset = 'assets/images/flags/us.jpg';
      }

    } else {

      this.langCode = val.map(element => element.code);

      this.flagvalue = val.map(element => element.flag);
    }

    this.themeService.theme.subscribe((theme) => {

      this.theme = theme;
    });

    this.authService.userAuthProfile.subscribe((file) => {

      const profile = SharedPreference.getProfile();

      const isMale = profile?.gender.toLowerCase() === "m" || profile?.gender.toLowerCase() === "male";

      this.profileImage = profile?.profileImage ? profile.profileImage : { fileUrl: isMale ? MALE_ICON_PATH : FEMALE_ICON_PATH };
    });

    this.themeService.theme.subscribe((theme) => {

      this.theme = theme;
    });
  }


  /**
   * Language Value Set
   */
  setLanguage(text: string, lang: string, flag: string, code: string) {

    this.countryName = text;
    this.flagvalue = flag;
    this.cookieValue = lang;
    this.langCode = code;
    this.languageService.setLanguage(lang);

    // Load System Role
    this.systemFunctionService.systemFunction().subscribe({

      next: (res: any) => {

        const data = res.payload.data ?? [];

        if (res.success) {

          SharedPreference.setSystemFunctions(data as SystemFunction[]);

          // Config App SideBar Menu
          SharedPreference.setAppSideBarMenuItems(
            this.sidebarFunctionService.configAppSideBarMenuItems(data as SystemFunction[])
          );

          // Config Miscellaneous SideBar Menu
          SharedPreference.setMiscellaneousSideBarMenuItems(
            this.sidebarFunctionService.configMiscellaneousSideBarMenuItems(data as SystemFunction[])
          );

          // Config Admin SideBar Menu
          SharedPreference.setAdminSideBarMenuItems(
            this.sidebarFunctionService.configAdminSideBarMenuItems(data as SystemFunction[])
          );

          if (data.length > 0) location.reload();

        } else {

          this.toastr.error(res.message, 'Operation');
        }
      },
      error: (err: ResponseError) => {

        this.toastr.error(err.message, 'Operation');
      }
    });
  }

  /**
   * Toggle the menu bar when having mobile screen
   */
  toggleMobileMenu(event: any) {

    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
  }

  /**
   * Toggles the right sidebar
   */
  toggleRightSidebar() {
    this.settingsButtonClicked.emit();
  }

  /**
   * Logout the user
   */
  logout() {

    this.spinner.show();

    this.authService.logout({}).subscribe({
      next: (res: any) => { },
      error: (err: ResponseError) => {
        this.spinner.hide();
      },
      complete: () => {
        this.spinner.hide();
      }
    })
  }

  /**
   * Change New Password
   */
  openChangePasswordModal() {

    this.modalService.open(ChangePasswordModalComponent, { backdrop: 'static', size: 'sm' });
  }

  /**
   * Lock current screen
   */
  lockScreen(): void {

    this.lockScreenService.lockScreen();
  }

  /**
   * App search action
   */
  appSearchAction(): void {

    if (this.appSearch?.length > 0) {

      const code = this.appSearch.trim().toUpperCase();

      this.appSearch = null;

      const action = this.searchConfigActions()[code];

      if (action) {

        if (!hasRequiredAuthority([code])) return;

        action.createTab(code);
      }
    }
  }

  private createListTab(code: string, componentName: string, label: string): void {

    const sideBarMenuItem: SideBarMenu = {
      id: code,
      code: code,
      label: label,
      componentName: componentName,
      link: this.sidebarLinkService.path(code),
      data: null,
    };

    this.tabMenuService.createLocalSideBarTabMenu(sideBarMenuItem);
  }

  private searchConfigActions(): {[key: string]: { label?: string, componentName?: string, createTab: (code: string) => void }} {

    return {

      // Application
      'LSTSHP': {
        label: 'Shipment',
        componentName: 'ShipmentListComponent',
        createTab: (code) => this.createListTab(code, 'ShipmentListComponent', 'Shipment'),
      },
      'NEWSHP': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.shipment()),
      },
      'LSTCSM': {
        label: 'Customer',
        componentName: 'CustomerListComponent',
        createTab: (code) => this.createListTab(code, 'CustomerListComponent', 'Customer'),
      },
      'NEWCSM': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.customer()),
      },
      'LSTQTT': {
        label: 'Quotation',
        componentName: 'QuotationListComponent',
        createTab: (code) => this.createListTab(code, 'QuotationListComponent', 'Quotation'),
      },
      'NEWQTT': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.quotation()),
      },
      'LSTAGN': {
        label: 'Agent',
        componentName: 'AgentListComponent',
        createTab: (code) => this.createListTab(code, 'AgentListComponent', 'Agent'),
      },
      'NEWAGN': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.agent()),
      },
      //Miscellaneous
      'LSTCMD': {
        label: 'Commodity',
        componentName: 'CommodityListComponent',
        createTab: (code) => this.createListTab(code, 'CommodityListComponent', 'Commodity'),
      },
      'NEWCMD': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.commodity()),
      },
      'LSTCMT': {
        label: 'Commodity Type',
        componentName: 'CommodityTypeListComponent',
        createTab: (code) => this.createListTab(code, 'CommodityTypeListComponent', 'Commodity Type'),
      },
      'NEWCMT': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.commodityType()),
      },
      'LSTCHP': {
        label: 'Check Poiint',
        componentName: 'CheckPointListComponent',
        createTab: (code) => this.createListTab(code, 'CheckPointListComponent', 'Check Poiint'),
      },
      // Sales & Marketing
      'NEWSLM': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.salesman()),
      },
      'LSTSLM': {
        label: 'Salesman',
        componentName: 'SalesmanListComponent',
        createTab: (code) => this.createListTab(code, 'SalesmanListComponent', 'Salesman'),
      },
      'NEWSLT': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.salesTeam()),
      },
      'LSTSLT': {
        label: 'Sales Team',
        componentName: 'SalesTeamListComponent',
        createTab: (code) => this.createListTab(code, 'SalesTeamListComponent', 'Sales Team'),
      },
      'NEWSLG': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.salesGroup()),
      },
      'LSTSLG': {
        label: 'Sales Group',
        componentName: 'SalesGroupListComponent',
        createTab: (code) => this.createListTab(code, 'SalesGroupListComponent', 'Sales Group'),
      },
      // Administrator
      'LSTUAU': {
        label: 'User',
        componentName: 'CompanyUserListComponent',
        createTab: (code) => this.createListTab(code, 'CompanyUserListComponent', 'User'),
      },
      'NEWUAU': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyUser()),
      },
      'LSTBRN': {
        label: 'Branch',
        componentName: 'CompanyBranchListComponent',
        createTab: (code) => this.createListTab(code, 'CompanyBranchListComponent', 'Branch'),
      },
      'NEWBRN': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyBranch()),
      },
      'LSTSIT': {
        label: 'Site',
        componentName: 'SiteListComponent',
        createTab: (code) => this.createListTab(code, 'SiteListComponent', 'Site'),
      },
      'NEWSIT': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.site()),
      },
      'LSTCSA': {
        label: 'System Authority',
        componentName: 'CompanySystemAuthorityListComponent',
        createTab: (code) => this.createListTab(code, 'CompanySystemAuthorityListComponent', 'System Authority'),
      },
      'LSTSSR': {
        label: 'System Role',
        componentName: 'CompanyUserSystemRoleListComponent',
        createTab: (code) => this.createListTab(code, 'CompanyUserSystemRoleListComponent', 'System Role'),
      },
      'NEWSSR': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyUserSystemRole()),
      },
      'LSTMBR': {
        label: 'Mobile Role',
        componentName: 'CompanyUserMobileRoleListComponent',
        createTab: (code) => this.createListTab(code, 'CompanyUserMobileRoleListComponent', 'Mobile Role'),
      },
      'NEWMBR': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.companyUserMobileRole()),
      },
      'LSTCTR': {
        label: 'Country',
        componentName: 'CountryListComponent',
        createTab: (code) => this.createListTab(code, 'CountryListComponent', 'Country'),
      },
      'NEWCTR': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.country()),
      },
      'LSTPRV': {
        label: 'Province',
        componentName: 'ProvinceListComponent',
        createTab: (code) => this.createListTab(code, 'ProvinceListComponent', 'Province'),
      },
      'NEWPRV': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.province()),
      },
      'LSTDST': {
        label: 'District',
        componentName: 'DistrictListComponent',
        createTab: (code) => this.createListTab(code, 'DistrictListComponent', 'District'),
      },
      'NEWDST': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.district()),
      },
      'LSTCOM': {
        label: 'Commune',
        componentName: 'CommuneListComponent',
        createTab: (code) => this.createListTab(code, 'CommuneListComponent', 'Commune'),
      },
      'NEWCOM': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.commune()),
      },
      'LSTVLG': {
        label: 'Village',
        componentName: 'VillageListComponent',
        createTab: (code) => this.createListTab(code, 'VillageListComponent', 'Village'),
      },
      'NEWVLG': {
        createTab: () => this.tabMenuService.createLocalSideBarTabMenu(this.tabMenuService.village()),
      },
    };
  }
}
