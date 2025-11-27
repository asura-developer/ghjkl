import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {AppModuleRoutingModule} from './app-module-routing.module';
import {AppHomeComponent} from './app-home/app-home.component';
import {
  NgbCarouselModule,
  NgbCollapseModule,
  NgbModule,
  NgbNavModule,
  NgbTooltipModule,
  NgbTypeahead
} from '@ng-bootstrap/ng-bootstrap';
import {AccountModule} from '../account/account.module';
import {NgxEchartsModule} from 'ngx-echarts';
import {ComponentsModule} from 'src/app/components/components.module';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {AgGridModule} from '@ag-grid-community/angular';
import {ModuleRegistry} from '@ag-grid-community/core';
import {LicenseManager} from '@ag-grid-enterprise/core';
import {ClientSideRowModelModule} from '@ag-grid-community/client-side-row-model';
import {AppDashboardComponent} from './app-dashboard/app-dashboard.component';
import {ClipboardModule} from '@ag-grid-enterprise/clipboard';
import {MenuModule} from '@ag-grid-enterprise/menu';
import {RangeSelectionModule} from '@ag-grid-enterprise/range-selection';
import {CustomerListComponent} from './customer/customer-list/customer-list.component';
import {CustomerDetailComponent} from './customer/customer-detail/customer-detail.component';
import {CountryModalComponent} from './location/country-modal/country-modal.component';
import {ProvinceModalComponent} from './location/province-modal/province-modal.component';
import {DistrictModalComponent} from './location/district-modal/district-modal.component';
import {CommuneModalComponent} from './location/commune-modal/commune-modal.component';
import {
  CompanyCustomerPlatformModalComponent
} from './companyCustomerPlatform/company-customer-platform-modal/company-customer-platform-modal.component';
import {
  CompanyCustomerTypeModalComponent
} from './companyCustomerType/company-customer-type-modal/company-customer-type-modal.component';
import {CustomerModalComponent} from './customer/customer-modal/customer-modal.component';
import {
  CompanyPaymentMethodModalComponent
} from './companyPaymentMethod/company-payment-method-modal/company-payment-method-modal.component';
import {LicenseKeyService} from 'src/app/data/services/license-key.service';
import {CalendarComponent} from './calendar/calendar.component';
import {FullCalendarModule} from '@fullcalendar/angular';
import {TranslateModule} from '@ngx-translate/core';
import {LocationSelectModalComponent} from './location/location-select-modal/location-select-modal.component';
import {VillageModalComponent} from './location/village-modal/village-modal.component';
import {CustomerAddressListComponent} from './customer-address/customer-address-list/customer-address-list.component';
import {
  CustomerAddressDetailComponent
} from './customer-address/customer-address-detail/customer-address-detail.component';
import {DirectivesModule} from 'src/app/directives/directives.module';
import {
  CustomerFileManagerListComponent
} from './customer-file-manager/customer-file-manager-list/customer-file-manager-list.component';
import {
  CustomerFileManagerDetailComponent
} from './customer-file-manager/customer-file-manager-detail/customer-file-manager-detail.component';
import {
  CustomerFileManagerOperationComponent
} from './customer-file-manager/customer-file-manager-operation/customer-file-manager-operation.component';
import {BarLabelRotationChartComponent} from './echarts/bar-label-rotation-chart/bar-label-rotation-chart.component';
import {StackedLineChartComponent} from './echarts/stacked-line-chart/stacked-line-chart.component';
import {FwfBillOfLoadingComponent} from './shipment/fwf-bill-of-loading/fwf-bill-of-loading.component';
import {NissinBillOfLoadingComponent} from './shipment/nissin-bill-of-loading/nissin-bill-of-loading.component';
import {PrintOptionModalComponent} from './shipment/print-option-modal/print-option-modal.component';
import {
  AmericanCargocareBillOfLoadingComponent
} from './shipment/american-cargocare-bill-of-loading/american-cargocare-bill-of-loading.component';
import {FwfAirWaybillComponent} from './shipment/fwf-air-waybill/fwf-air-waybill.component';
import {
  CustomerCategoryModalComponent
} from './customer-category/customer-category-modal/customer-category-modal.component';
import {MasterDetailModule} from '@ag-grid-enterprise/master-detail';
import {
  CustomerApproachStatusDetailComponent
} from './customer-approach-status/customer-approach-status-detail/customer-approach-status-detail.component';
import {
  CustomerApproachStatusFileManagerListComponent
} from './customer-approach-status-file-manager/customer-approach-status-file-manager-list/customer-approach-status-file-manager-list.component';
import {
  CustomerApproachStatusFileManagerDetailComponent
} from './customer-approach-status-file-manager/customer-approach-status-file-manager-detail/customer-approach-status-file-manager-detail.component';
import {ApproachStatusModalComponent} from './approach-status/approach-status-modal/approach-status-modal.component';
import {AgentListComponent} from './agent/agent-list/agent-list.component';
import {AgentDetailComponent} from './agent/agent-detail/agent-detail.component';
import {
  StatementAmountDetailComponent
} from './statement-amount/statement-amount-detail/statement-amount-detail.component';
import {StatementTypeModalComponent} from './statement-type/statement-type-modal/statement-type-modal.component';
import {
  BatchAddContainerModalComponent
} from './shipment/batch-add-container-modal/batch-add-container-modal.component';
import {
  ShipmentCheckpointDetailComponent
} from './shipment-checkpoint/shipment-checkpoint-detail/shipment-checkpoint-detail.component';
import {ShipmentListComponent} from './shipment/shipment-list/shipment-list.component';
import {ShipmentDetailComponent} from './shipment/shipment-detail/shipment-detail.component';
import {IssueBillConfirmModalComponent} from './shipment/issue-bill-confirm-modal/issue-bill-confirm-modal.component';
import {QuotationDetailComponent} from './quotation/quotation-detail/quotation-detail.component';
import {QuotationListComponent} from './quotation/quotation-list/quotation-list.component';
import {
  QuotationInvoiceStatementDetailComponent
} from './quotation-invoice-statement/quotation-invoice-statement-detail/quotation-invoice-statement-detail.component';
import {QuotationBillComponent} from './quotation/quotation-bill/quotation-bill.component';
import {
  ReimbursementStatementTypeModalComponent
} from './reimbursement-statement-type/reimbursement-statement-type-modal/reimbursement-statement-type-modal.component';
import {
  QuotationIssuedConfirmModalComponent
} from './quotation/quotation-issued-confirm-modal/quotation-issued-confirm-modal.component';
import {
  CustomerSignConfirmModalComponent
} from './quotation/customer-sign-confirm-modal/customer-sign-confirm-modal.component';
import {
  CustomerSignPreviewModalComponent
} from './quotation/customer-sign-preview-modal/customer-sign-preview-modal.component';

import {
  QuotationConfirmDeleteModalComponent
} from './quotation/quotation-confirm-delete-modal/quotation-confirm-delete-modal.component';
import {QuotationModalComponent} from './quotation/quotation-modal/quotation-modal.component';
import {AuthorizationModalComponent} from './shipment/authorization-modal/authorization-modal.component';
import {AuthorizeLetterComponent} from './shipment/authorize-letter/authorize-letter.component';
import {
  StatmentAmounQuotationModalComponent
} from "./statement-amount/statment-amoun-quotation-modal/statment-amoun-quotation-modal.component";
import {RowGroupingModule} from "ag-grid-enterprise";
import {OneImageCropModule} from "../../one-crop";
import {OneGridModule} from "../../one-grid";
import {
  ShippingServiceModalComponent
} from './shipping-service/shipping-service-modal/shipping-service-modal.component';
import {BaseTableComponentComponent} from "../../type-ahead/base-table-component/base-table-component.component";
import { AdvanceClearanceComponent } from './shipment/advance-clearance/advance-clearance.component';
import { ShipmentRouteComponent } from './shipment/shipment-route/shipment-route.component';
import { NewShipmentModalComponent } from './shipment/new-shipment-modal/new-shipment-modal.component';
import { LogisticServiceModalComponent } from './logistic-service/logistic-service-modal/logistic-service-modal.component';
import { ItemChargeModalComponent } from './item-charge/item-charge-modal/item-charge-modal.component';

// Register the required feature modules with the Grid
ModuleRegistry.registerModules([
    ClientSideRowModelModule,
    ClipboardModule,
    MenuModule,
    RangeSelectionModule,
    MasterDetailModule,
    RowGroupingModule
]);

@NgModule({
    declarations: [
        AppHomeComponent,
        AppDashboardComponent,
        CustomerListComponent,
        CustomerDetailComponent,
        CountryModalComponent,
        ProvinceModalComponent,
        DistrictModalComponent,
        CommuneModalComponent,
        CompanyCustomerPlatformModalComponent,
        CompanyCustomerTypeModalComponent,
        CustomerModalComponent,
        CompanyPaymentMethodModalComponent,
        CalendarComponent,
        LocationSelectModalComponent,
        VillageModalComponent,
        CustomerAddressListComponent,
        CustomerAddressDetailComponent,
        CustomerFileManagerListComponent,
        CustomerFileManagerDetailComponent,
        CustomerFileManagerOperationComponent,
        BarLabelRotationChartComponent,
        StackedLineChartComponent,
        FwfBillOfLoadingComponent,
        NissinBillOfLoadingComponent,
        PrintOptionModalComponent,
        AmericanCargocareBillOfLoadingComponent,
        FwfAirWaybillComponent,
        CustomerCategoryModalComponent,
        CustomerApproachStatusDetailComponent,
        CustomerApproachStatusFileManagerListComponent,
        CustomerApproachStatusFileManagerDetailComponent,
        ApproachStatusModalComponent,
        AgentListComponent,
        AgentDetailComponent,
        StatementAmountDetailComponent,
        StatementTypeModalComponent,
        BatchAddContainerModalComponent,
        ShipmentCheckpointDetailComponent,
        ShipmentListComponent,
        ShipmentDetailComponent,
        IssueBillConfirmModalComponent,
        QuotationDetailComponent,
        QuotationListComponent,
        QuotationInvoiceStatementDetailComponent,
        QuotationBillComponent,
        ReimbursementStatementTypeModalComponent,
        QuotationIssuedConfirmModalComponent,
        CustomerSignConfirmModalComponent,
        CustomerSignPreviewModalComponent,
        QuotationConfirmDeleteModalComponent,
        QuotationModalComponent,
        AuthorizationModalComponent,
        AuthorizeLetterComponent,
        StatmentAmounQuotationModalComponent,
        ShippingServiceModalComponent,
        AdvanceClearanceComponent,
        ShipmentRouteComponent,
        NewShipmentModalComponent,
        LogisticServiceModalComponent,
        ItemChargeModalComponent
    ],
    imports: [
        CommonModule,
        AppModuleRoutingModule,
        FormsModule,
        ComponentsModule,
        AgGridModule,
        NgbCollapseModule,
        FormsModule,
        ReactiveFormsModule,
        AccountModule,
        NgbCarouselModule,
        NgbModule,
        FullCalendarModule,
        TranslateModule,
        NgxEchartsModule.forRoot({
            /**
             * This will import all modules from echarts.
             * If you only need custom modules,
             * please refer to [Custom Build] section.
             */
            echarts: () => import('echarts'), // or import('./path-to-my-custom-echarts')
        }),
        NgbTooltipModule,
        NgbNavModule,
        NgbTypeahead,
        DirectivesModule,
        OneGridModule,
        OneImageCropModule.forRoot({}),
        BaseTableComponentComponent

    ]
})
export class AppModuleModule {

    constructor(private licenseKeyService: LicenseKeyService) {

        LicenseManager.setLicenseKey(this.licenseKeyService.getAgGridLicenseKey());
    }
}
