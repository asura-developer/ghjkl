import {Injectable} from '@angular/core';
import {AdminHomeComponent} from 'src/app/pages/admin/admin-home/admin-home.component';
import {CompanyUserListComponent} from 'src/app/pages/admin/company-user/company-user-list/company-user-list.component';
import {
  SubCompanyDetailComponent
} from 'src/app/pages/admin/sub-company/sub-company-detail/sub-company-detail.component';
import {SubCompanyListComponent} from 'src/app/pages/admin/sub-company/sub-company-list/sub-company-list.component';
import {
  CompanyUserSystemRoleListComponent
} from 'src/app/pages/admin/company-user-system-role/company-user-system-role-list/company-user-system-role-list.component';
import {AppHomeComponent} from 'src/app/pages/app/app-home/app-home.component';
import {CompanyListComponent} from 'src/app/pages/admin/company/company-list/company-list.component';
import {CompanyDetailComponent} from 'src/app/pages/admin/company/company-detail/company-detail.component';
import {
  CompanyBranchListComponent
} from 'src/app/pages/admin/company-branch/company-branch-list/company-branch-list.component';
import {
  CompanyBranchDetailComponent
} from 'src/app/pages/admin/company-branch/company-branch-detail/company-branch-detail.component';
import {
  CompanyUserDetailComponent
} from 'src/app/pages/admin/company-user/company-user-detail/company-user-detail.component';
import {
  CompanyUserSystemRoleDetailComponent
} from 'src/app/pages/admin/company-user-system-role/company-user-system-role-detail/company-user-system-role-detail.component';
import {AppDashboardComponent} from 'src/app/pages/app/app-dashboard/app-dashboard.component';
import {
  CompanyUserMobileRoleListComponent
} from 'src/app/pages/admin/company-user-mobile-role/company-user-mobile-role-list/company-user-mobile-role-list.component';
import {
  CompanyUserMobileRoleDetailComponent
} from 'src/app/pages/admin/company-user-mobile-role/company-user-mobile-role-detail/company-user-mobile-role-detail.component';
import {
  CompanySystemAuthorityListComponent
} from 'src/app/pages/admin/company-system-authority/company-system-authority-list/company-system-authority-list.component';
import {
  CompanySystemAuthorityDetailComponent
} from 'src/app/pages/admin/company-system-authority/company-system-authority-detail/company-system-authority-detail.component';
import {CommodityListComponent} from 'src/app/pages/miscellaneous/commodity/commodity-list/commodity-list.component';
import {
  CommodityDetailComponent
} from 'src/app/pages/miscellaneous/commodity/commodity-detail/commodity-detail.component';
import {
  CommodityTypeListComponent
} from 'src/app/pages/miscellaneous/commodityType/commodity-type-list/commodity-type-list.component';
import {
  CommodityTypeDetailComponent
} from 'src/app/pages/miscellaneous/commodityType/commodity-type-detail/commodity-type-detail.component';
import {MiscellaneousHomeComponent} from 'src/app/pages/miscellaneous/miscellaneous-home/miscellaneous-home.component';
import {
  CheckPointListComponent
} from 'src/app/pages/miscellaneous/check-point/check-point-list/check-point-list.component';
import {
  CheckPointDetailComponent
} from 'src/app/pages/miscellaneous/check-point/check-point-detail/check-point-detail.component';
import {CustomerListComponent} from 'src/app/pages/app/customer/customer-list/customer-list.component';
import {CustomerDetailComponent} from 'src/app/pages/app/customer/customer-detail/customer-detail.component';
import {SiteListComponent} from 'src/app/pages/admin/site/site-list/site-list.component';
import {SiteDetailComponent} from 'src/app/pages/admin/site/site-detail/site-detail.component';
import {CalendarComponent} from 'src/app/pages/app/calendar/calendar.component';
import {
  CustomerAddressListComponent
} from 'src/app/pages/app/customer-address/customer-address-list/customer-address-list.component';
import {
  CustomerAddressDetailComponent
} from 'src/app/pages/app/customer-address/customer-address-detail/customer-address-detail.component';
import {
  CustomerFileManagerDetailComponent
} from 'src/app/pages/app/customer-file-manager/customer-file-manager-detail/customer-file-manager-detail.component';
import {
  CustomerFileManagerListComponent
} from 'src/app/pages/app/customer-file-manager/customer-file-manager-list/customer-file-manager-list.component';
import {
  CustomerFileManagerOperationComponent
} from 'src/app/pages/app/customer-file-manager/customer-file-manager-operation/customer-file-manager-operation.component';
import {
  SalesGroupListComponent
} from 'src/app/pages/sales-marketing/sales-group/sales-group-list/sales-group-list.component';
import {
  SalesGroupDetailComponent
} from 'src/app/pages/sales-marketing/sales-group/sales-group-detail/sales-group-detail.component';
import {
  SalesTeamListComponent
} from 'src/app/pages/sales-marketing/sales-team/sales-team-list/sales-team-list.component';
import {
  SalesTeamDetailComponent
} from 'src/app/pages/sales-marketing/sales-team/sales-team-detail/sales-team-detail.component';
import {SalesmanListComponent} from 'src/app/pages/sales-marketing/salesman/salesman-list/salesman-list.component';
import {
  SalesmanDetailComponent
} from 'src/app/pages/sales-marketing/salesman/salesman-detail/salesman-detail.component';
import {
  FreightCardDetailComponent
} from 'src/app/pages/sales-marketing/freight-card/freight-card-detail/freight-card-detail.component';
import {
  FreightCardListComponent
} from 'src/app/pages/sales-marketing/freight-card/freight-card-list/freight-card-list.component';
import {
  FreightCardZoneListComponent
} from 'src/app/pages/sales-marketing/freight-card-zone/freight-card-zone-list/freight-card-zone-list.component';
import {
  FreightCardZoneCreateComponent
} from 'src/app/pages/sales-marketing/freight-card-zone/freight-card-zone-create/freight-card-zone-create.component';
import {
  FreightCardZoneDetailComponent
} from 'src/app/pages/sales-marketing/freight-card-zone/freight-card-zone-detail/freight-card-zone-detail.component';
import {
  ShipmentChargeableListComponent
} from 'src/app/pages/sales-marketing/shipment-chargeable/shipment-chargeable-list/shipment-chargeable-list.component';
import {
  ShipmentChargeableDetailComponent
} from 'src/app/pages/sales-marketing/shipment-chargeable/shipment-chargeable-detail/shipment-chargeable-detail.component';
import {
  SalesMarketingHomeComponent
} from 'src/app/pages/sales-marketing/sales-marketing-home/sales-marketing-home.component';
import {
  CustomerSectorListComponent
} from 'src/app/pages/miscellaneous/customer-sector/customer-sector-list/customer-sector-list.component';
import {
  CustomerSectorDetailComponent
} from 'src/app/pages/miscellaneous/customer-sector/customer-sector-detail/customer-sector-detail.component';
import {
  CustomerApproachStatusDetailComponent
} from 'src/app/pages/app/customer-approach-status/customer-approach-status-detail/customer-approach-status-detail.component';
import {
  CustomerApproachStatusFileManagerListComponent
} from 'src/app/pages/app/customer-approach-status-file-manager/customer-approach-status-file-manager-list/customer-approach-status-file-manager-list.component';
import {
  CustomerApproachStatusFileManagerDetailComponent
} from 'src/app/pages/app/customer-approach-status-file-manager/customer-approach-status-file-manager-detail/customer-approach-status-file-manager-detail.component';
import {AgentListComponent} from 'src/app/pages/app/agent/agent-list/agent-list.component';
import {AgentDetailComponent} from 'src/app/pages/app/agent/agent-detail/agent-detail.component';
import {
  StatementAmountDetailComponent
} from "../../pages/app/statement-amount/statement-amount-detail/statement-amount-detail.component";
import {
  ShipmentCheckpointDetailComponent
} from "../../pages/app/shipment-checkpoint/shipment-checkpoint-detail/shipment-checkpoint-detail.component";
import {ShipmentListComponent} from "../../pages/app/shipment/shipment-list/shipment-list.component";
import {ShipmentDetailComponent} from "../../pages/app/shipment/shipment-detail/shipment-detail.component";
import {QuotationDetailComponent} from "../../pages/app/quotation/quotation-detail/quotation-detail.component";
import {QuotationListComponent} from "../../pages/app/quotation/quotation-list/quotation-list.component";
import {
  QuotationInvoiceStatementDetailComponent
} from "../../pages/app/quotation-invoice-statement/quotation-invoice-statement-detail/quotation-invoice-statement-detail.component";
import {CountryListComponent} from "../../pages/miscellaneous/location/country-list/country-list.component";
import {CountryDetailComponent} from "../../pages/miscellaneous/location/country-detail/country-detail.component";
import {ProvinceDetailComponent} from "../../pages/miscellaneous/location/province-detail/province-detail.component";
import {DistrictDetailComponent} from "../../pages/miscellaneous/location/district-detail/district-detail.component";
import {CommuneDetailComponent} from "../../pages/miscellaneous/location/commune-detail/commune-detail.component";
import {VillageListComponent} from "../../pages/miscellaneous/location/village-list/village-list.component";
import {VillageDetailComponent} from "../../pages/miscellaneous/location/village-detail/village-detail.component";
import {ProvinceListComponent} from "../../pages/miscellaneous/location/province-list/province-list.component";
import {DistrictListComponent} from "../../pages/miscellaneous/location/district-list/district-list.component";
import {CommuneListComponent} from "../../pages/miscellaneous/location/commune-list/commune-list.component";
import {AdvanceClearanceComponent} from "../../pages/app/shipment/advance-clearance/advance-clearance.component";
import {ShipmentRouteComponent} from "../../pages/app/shipment/shipment-route/shipment-route.component";

@Injectable({
  providedIn: 'root'
})
export class ComponentService {

  constructor() { }

  name(value: string): any {

    switch (value) {

      // Application
      case "AppHomeComponent": return AppHomeComponent;
      case "AppDashboardComponent": return AppDashboardComponent;
      case "CalendarComponent": return CalendarComponent;

      case "AgentListComponent": return AgentListComponent;
      case "AgentDetailComponent": return AgentDetailComponent;

      case "CustomerListComponent": return CustomerListComponent;
      case "CustomerDetailComponent": return CustomerDetailComponent;

      case "CustomerAddressListComponent": return CustomerAddressListComponent;
      case "CustomerAddressDetailComponent": return CustomerAddressDetailComponent;

      case "CustomerFileManagerListComponent": return CustomerFileManagerListComponent;
      case "CustomerFileManagerDetailComponent": return CustomerFileManagerDetailComponent;
      case "CustomerFileManagerOperationComponent": return CustomerFileManagerOperationComponent;

      case "CustomerApproachStatusDetailComponent": return CustomerApproachStatusDetailComponent;
      case "CustomerApproachStatusFileManagerListComponent": return CustomerApproachStatusFileManagerListComponent;
      case "CustomerApproachStatusFileManagerDetailComponent": return CustomerApproachStatusFileManagerDetailComponent;

      // Sales & Marketing
      case "SalesMarketingHomeComponent": return SalesMarketingHomeComponent;
      case "FreightCardListComponent": return FreightCardListComponent;
      case "FreightCardDetailComponent": return FreightCardDetailComponent;

      case "FreightCardZoneListComponent": return FreightCardZoneListComponent;
      case "FreightCardZoneCreateComponent": return FreightCardZoneCreateComponent;
      case "FreightCardZoneDetailComponent": return FreightCardZoneDetailComponent;

      case "ShipmentChargeableListComponent": return ShipmentChargeableListComponent;
      case "ShipmentChargeableDetailComponent": return ShipmentChargeableDetailComponent;

      case "SalesGroupListComponent": return SalesGroupListComponent;
      case "SalesGroupDetailComponent": return SalesGroupDetailComponent;

      case "SalesTeamListComponent": return SalesTeamListComponent;
      case "SalesTeamDetailComponent": return SalesTeamDetailComponent;

      case "SalesmanListComponent": return SalesmanListComponent;
      case "SalesmanDetailComponent": return SalesmanDetailComponent;

      // Miscellaneous
      case "MiscellaneousHomeComponent": return MiscellaneousHomeComponent;

      case "CommodityListComponent": return CommodityListComponent;
      case "CommodityDetailComponent": return CommodityDetailComponent;

      case "CommodityTypeListComponent": return CommodityTypeListComponent;
      case "CommodityTypeDetailComponent": return CommodityTypeDetailComponent;

      case "CheckPointListComponent": return CheckPointListComponent;
      case "CheckPointDetailComponent": return CheckPointDetailComponent;

      case "CustomerSectorListComponent": return CustomerSectorListComponent;
      case "CustomerSectorDetailComponent": return CustomerSectorDetailComponent;

      // Administrator
      case "AdminHomeComponent": return AdminHomeComponent;

      case "ShipmentListComponent": return ShipmentListComponent;
      case "ShipmentDetailComponent": return ShipmentDetailComponent;

      case "ShipmentCheckpointDetailComponent": return ShipmentCheckpointDetailComponent;

      case "CompanyListComponent": return CompanyListComponent;
      case "CompanyDetailComponent": return CompanyDetailComponent;

      case "SubCompanyListComponent": return SubCompanyListComponent;
      case "SubCompanyDetailComponent": return SubCompanyDetailComponent;

      case "CompanyBranchListComponent": return CompanyBranchListComponent;
      case "CompanyBranchDetailComponent": return CompanyBranchDetailComponent;

      case "SiteListComponent": return SiteListComponent;
      case "SiteDetailComponent": return SiteDetailComponent;

      case "CompanyUserListComponent": return CompanyUserListComponent;
      case "CompanyUserDetailComponent": return CompanyUserDetailComponent;

      case "CompanySystemAuthorityListComponent": return CompanySystemAuthorityListComponent;
      case "CompanySystemAuthorityDetailComponent": return CompanySystemAuthorityDetailComponent;

      case "CompanyUserSystemRoleListComponent": return CompanyUserSystemRoleListComponent;
      case "CompanyUserSystemRoleDetailComponent": return CompanyUserSystemRoleDetailComponent;

      case "CompanyUserMobileRoleListComponent": return CompanyUserMobileRoleListComponent;
      case "CompanyUserMobileRoleDetailComponent": return CompanyUserMobileRoleDetailComponent;

      case "CountryListComponent": return CountryListComponent;
      case "CountryDetailComponent": return CountryDetailComponent;

      case "ProvinceListComponent": return ProvinceListComponent;
      case "ProvinceDetailComponent": return ProvinceDetailComponent;

      case "DistrictListComponent": return DistrictListComponent;
      case "DistrictDetailComponent": return DistrictDetailComponent;

      case "CommuneListComponent": return CommuneListComponent;
      case "CommuneDetailComponent": return CommuneDetailComponent;

      case "VillageListComponent": return VillageListComponent;
      case "VillageDetailComponent": return VillageDetailComponent;

      case "StatementAmountDetailComponent": return StatementAmountDetailComponent;

      case "QuotationListComponent": return QuotationListComponent;
      case "QuotationDetailComponent": return QuotationDetailComponent

      case "QuotationInvoiceStatementDetailComponent": return QuotationInvoiceStatementDetailComponent;

      case "AdvanceClearanceComponent": return AdvanceClearanceComponent;

      case "ShipmentRouteComponent": return ShipmentRouteComponent;


      default: return null;
    }
  }
}
