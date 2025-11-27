import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {AdminRoutingModule} from './admin-routing.module';
import {CompanyUserListComponent} from './company-user/company-user-list/company-user-list.component';
import {
  CompanyUserSystemRoleListComponent
} from './company-user-system-role/company-user-system-role-list/company-user-system-role-list.component';
import {AgGridModule} from '@ag-grid-community/angular';
import {ModuleRegistry} from '@ag-grid-community/core';
import {LicenseManager} from '@ag-grid-enterprise/core';
import {ClientSideRowModelModule} from '@ag-grid-community/client-side-row-model';
import {ClipboardModule} from '@ag-grid-enterprise/clipboard';
import {MenuModule} from '@ag-grid-enterprise/menu';
import {RangeSelectionModule} from '@ag-grid-enterprise/range-selection';
import {MasterDetailModule} from '@ag-grid-enterprise/master-detail';
import {AdminHomeComponent} from './admin-home/admin-home.component';
import {
  NgbCarouselModule,
  NgbCollapseModule,
  NgbModule,
  NgbNavModule,
  NgbOffcanvasConfig,
  NgbOffcanvasModule,
  NgbTypeaheadModule
} from '@ng-bootstrap/ng-bootstrap';
import {CompanyListComponent} from './company/company-list/company-list.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {SubCompanyDetailComponent} from './sub-company/sub-company-detail/sub-company-detail.component';
import {SubCompanyListComponent} from './sub-company/sub-company-list/sub-company-list.component';
import {CompanyModalComponent} from './company/company-modal/company-modal.component';
import {CompanyDetailComponent} from './company/company-detail/company-detail.component';
import {CompanyBranchDetailComponent} from './company-branch/company-branch-detail/company-branch-detail.component';
import {CompanyBranchListComponent} from './company-branch/company-branch-list/company-branch-list.component';
import {SubCompanyModalComponent} from './sub-company/sub-company-modal/sub-company-modal.component';
import {CompanyUserDetailComponent} from './company-user/company-user-detail/company-user-detail.component';
import {CompanyBranchModalComponent} from './company-branch/company-branch-modal/company-branch-modal.component';
import {CompanyTypeModalComponent} from './company-type/company-type-modal/company-type-modal.component';
import {
  CompanyBranchTypeModalComponent
} from './company-branch-type/company-branch-type-modal/company-branch-type-modal.component';
import {
  CompanyUserMobileRoleListComponent
} from './company-user-mobile-role/company-user-mobile-role-list/company-user-mobile-role-list.component';
import {
  CompanySystemModuleModalComponent
} from './company-system-module/company-system-module-modal/company-system-module-modal.component';
import {AccountModule} from '../account/account.module';
import {
  CompanyBranchCurrencyModalComponent
} from './company-branch-currency/company-branch-currency-modal/company-branch-currency-modal.component';
import {ComponentsModule} from '../../components/components.module';
import {CustomizeFieldsComponent} from './company-branch/customize-fields/customize-fields.component';
import {ExportModalComponent} from './company-branch/export-modal/export-modal.component';
import {
  CompanyUserMobileRoleDetailComponent
} from './company-user-mobile-role/company-user-mobile-role-detail/company-user-mobile-role-detail.component';
import {
  CompanySystemAuthorityModalComponent
} from './company-system-authority/company-system-authority-modal/company-system-authority-modal.component';
import {
  CompanySystemAuthorityListComponent
} from './company-system-authority/company-system-authority-list/company-system-authority-list.component';
import {
  CompanySystemAuthorityDetailComponent
} from './company-system-authority/company-system-authority-detail/company-system-authority-detail.component';
import {
  CompanySystemAuthorityPlatformModalComponent
} from './company-system-authority/company-system-authority-platform-modal/company-system-authority-platform-modal.component';
import {CompanyBankModalComponent} from './company-bank/company-bank-modal/company-bank-modal.component';
import {
  CompanyCurrencyModalComponent
} from './company-currency/company-currency-modal/company-currency-modal.component';
import {UserDepartmentModalComponent} from './user-department/user-department-modal/user-department-modal.component';
import {UserPositionModalComponent} from './user-position/user-position-modal/user-position-modal.component';
import {
  CompanyUserMobileRoleModalComponent
} from './company-user-mobile-role/company-user-mobile-role-modal/company-user-mobile-role-modal.component';
import {
  CompanyUserSystemRoleDetailComponent
} from './company-user-system-role/company-user-system-role-detail/company-user-system-role-detail.component';
import {
  CompanyUserSystemRoleModalComponent
} from './company-user-system-role/company-user-system-role-modal/company-user-system-role-modal.component';
import {
  SystemSalesmanTypeListComponent
} from './system-salesman-type/system-salesman-type-list/system-salesman-type-list.component';
import {
  SystemSalesmanTypeDetailComponent
} from './system-salesman-type/system-salesman-type-detail/system-salesman-type-detail.component';
import {
  SystemSalesmanTypeModalComponent
} from './system-salesman-type/system-salesman-type-modal/system-salesman-type-modal.component';
import {CompanyUserModalComponent} from './company-user/company-user-modal/company-user-modal.component';
import {LicenseKeyService} from 'src/app/data/services/license-key.service';
import {
  CompanyBranchPaymentMethodModalComponent
} from './company-branch-payment-method/company-branch-payment-method-modal/company-branch-payment-method-modal.component';
import {
  CompanyBranchPaymentGatewayModalComponent
} from './company-branch-payment-gateway/company-branch-payment-gateway-modal/company-branch-payment-gateway-modal.component';
import {GmtTimezoneModalComponent} from './timezone/gmt-timezone-modal/gmt-timezone-modal.component';
import {DirectivesModule} from 'src/app/directives/directives.module';
import {SiteDetailComponent} from './site/site-detail/site-detail.component';
import {SiteListComponent} from './site/site-list/site-list.component';
import {
  CompanySiteTypeModalComponent
} from './company-site-type/company-site-type-modal/company-site-type-modal.component';
import {TranslateModule} from '@ngx-translate/core';
import {UserAuthModalComponent} from './user-auth/user-auth-modal/user-auth-modal.component';
import {OneGridModule} from 'src/app/one-grid/one-grid.module';

// Register the required feature modules with the Grid
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ClipboardModule,
  MenuModule,
  RangeSelectionModule,
  MasterDetailModule
]);

@NgModule({
  declarations: [
    SubCompanyListComponent,
    CompanyBranchListComponent,
    CompanyUserListComponent,
    CompanyUserDetailComponent,
    CompanyUserSystemRoleListComponent,
    CompanyUserMobileRoleListComponent,
    AdminHomeComponent,
    SubCompanyDetailComponent,
    CompanyListComponent,
    CompanyModalComponent,
    CompanyDetailComponent,
    CompanyBranchDetailComponent,
    SubCompanyModalComponent,
    CustomizeFieldsComponent,
    CompanyBranchModalComponent,
    CompanyUserSystemRoleDetailComponent,
    CompanyTypeModalComponent,
    CompanyBranchTypeModalComponent,
    CompanySystemModuleModalComponent,
    CompanyUserSystemRoleModalComponent,
    CompanyBranchCurrencyModalComponent,
    CompanySystemAuthorityPlatformModalComponent,
    CompanyUserMobileRoleListComponent,
    CompanyUserMobileRoleDetailComponent,
    CompanySystemAuthorityListComponent,
    CompanySystemAuthorityDetailComponent,
    CompanySystemAuthorityModalComponent,
    ExportModalComponent,
    CompanyBankModalComponent,
    CompanyCurrencyModalComponent,
    UserDepartmentModalComponent,
    UserPositionModalComponent,
    CompanyUserMobileRoleModalComponent,
    SystemSalesmanTypeListComponent,
    SystemSalesmanTypeDetailComponent,
    SystemSalesmanTypeModalComponent,
    CompanyUserModalComponent,
    CompanyBranchPaymentMethodModalComponent,
    CompanyBranchPaymentGatewayModalComponent,
    GmtTimezoneModalComponent,
    SiteDetailComponent,
    SiteListComponent,
    CompanySiteTypeModalComponent,
    UserAuthModalComponent,
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    ComponentsModule,
    AgGridModule,
    NgbCollapseModule,
    NgbNavModule,
    FormsModule,
    ReactiveFormsModule,
    AccountModule,
    NgbCarouselModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbOffcanvasModule,
    DirectivesModule,
    TranslateModule,
    OneGridModule
  ],
  providers: [
    { provide: NgbOffcanvasConfig, useValue: { placement: 'end' } }
  ]
})
export class AdminModule {

  constructor(private licenseKeyService: LicenseKeyService) {

    LicenseManager.setLicenseKey(this.licenseKeyService.getAgGridLicenseKey());
  }
}
