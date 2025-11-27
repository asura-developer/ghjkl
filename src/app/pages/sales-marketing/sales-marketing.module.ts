import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {SalesMarketingRoutingModule} from './sales-marketing-routing.module';
import {SalesMarketingHomeComponent} from './sales-marketing-home/sales-marketing-home.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ComponentsModule} from 'src/app/components/components.module';
import {AgGridModule} from '@ag-grid-community/angular';
import {
  NgbCarouselModule,
  NgbCollapseModule,
  NgbModule,
  NgbNavModule,
  NgbOffcanvasConfig,
  NgbTooltipModule,
  NgbTypeahead
} from '@ng-bootstrap/ng-bootstrap';
import {DirectivesModule} from 'src/app/directives/directives.module';
import {TranslateModule} from '@ngx-translate/core';
import {FreightCardListComponent} from './freight-card/freight-card-list/freight-card-list.component';
import {FreightCardDetailComponent} from './freight-card/freight-card-detail/freight-card-detail.component';
import {FreightCardModalComponent} from './freight-card/freight-card-modal/freight-card-modal.component';
import {
  FreightCardZoneListComponent
} from './freight-card-zone/freight-card-zone-list/freight-card-zone-list.component';
import {
  FreightCardZoneDetailComponent
} from './freight-card-zone/freight-card-zone-detail/freight-card-zone-detail.component';
import {
  FreightCardZoneModalComponent
} from './freight-card-zone/freight-card-zone-modal/freight-card-zone-modal.component';
import {
  FreightCardZoneCreateComponent
} from './freight-card-zone/freight-card-zone-create/freight-card-zone-create.component';
import {CurrencyModalComponent} from '../admin/currency/currency-modal/currency-modal.component';
import {
  ShipmentChargeableListComponent
} from './shipment-chargeable/shipment-chargeable-list/shipment-chargeable-list.component';
import {
  ShipmentChargeableDetailComponent
} from './shipment-chargeable/shipment-chargeable-detail/shipment-chargeable-detail.component';
import {
  ShipmentChargeableModalComponent
} from './shipment-chargeable/shipment-chargeable-modal/shipment-chargeable-modal.component';
import {SalesGroupListComponent} from './sales-group/sales-group-list/sales-group-list.component';
import {SalesGroupDetailComponent} from './sales-group/sales-group-detail/sales-group-detail.component';
import {SalesGroupModalComponent} from './sales-group/sales-group-modal/sales-group-modal.component';
import {SalesTeamListComponent} from './sales-team/sales-team-list/sales-team-list.component';
import {SalesTeamDetailComponent} from './sales-team/sales-team-detail/sales-team-detail.component';
import {SalesTeamModalComponent} from './sales-team/sales-team-modal/sales-team-modal.component';
import {SalesmanListComponent} from './salesman/salesman-list/salesman-list.component';
import {SalesmanDetailComponent} from './salesman/salesman-detail/salesman-detail.component';
import {SalesmanModalComponent} from './salesman/salesman-modal/salesman-modal.component';
import {SalesmanTeamListComponent} from './salesman-team/salesman-team-list/salesman-team-list.component';
import {SalesmanTeamDetailComponent} from './salesman-team/salesman-team-detail/salesman-team-detail.component';
import {SalesmanTeamModalComponent} from './salesman-team/salesman-team-modal/salesman-team-modal.component';
import {SalesmanDeviceDetailComponent} from './salesman-device/salesman-device-detail/salesman-device-detail.component';
import {SalesmanDeviceModalComponent} from './salesman-device/salesman-device-modal/salesman-device-modal.component';
import {SalesmanTypeDetailComponent} from './salesman-type/salesman-type-detail/salesman-type-detail.component';
import {SalesmanTypeModalComponent} from './salesman-type/salesman-type-modal/salesman-type-modal.component';
import {SalesmanTypeListComponent} from './salesman-type/salesman-type-list/salesman-type-list.component';
import {SalesmanDeviceListComponent} from './salesman-device/salesman-device-list/salesman-device-list.component';
import {ModuleRegistry} from '@ag-grid-community/core';
import {ClientSideRowModelModule} from '@ag-grid-community/client-side-row-model';
import {ClipboardModule} from '@ag-grid-enterprise/clipboard';
import {MenuModule} from '@ag-grid-enterprise/menu';
import {RangeSelectionModule} from '@ag-grid-enterprise/range-selection';
import {LicenseKeyService} from 'src/app/data/services/license-key.service';
import {LicenseManager} from '@ag-grid-enterprise/core';
import {AccountModule} from '../account/account.module';
import {FullCalendarModule} from '@fullcalendar/angular';
import {NgxEchartsModule} from 'ngx-echarts';
import {OneGridModule} from "../../one-grid/one-grid.module";

// Register the required feature modules with the Grid
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ClipboardModule,
  MenuModule,
  RangeSelectionModule
]);

@NgModule({
  declarations: [
    SalesMarketingHomeComponent,
    FreightCardListComponent,
    FreightCardDetailComponent,
    FreightCardModalComponent,
    FreightCardZoneListComponent,
    FreightCardZoneDetailComponent,
    FreightCardZoneModalComponent,
    FreightCardZoneCreateComponent,
    CurrencyModalComponent,
    ShipmentChargeableListComponent,
    ShipmentChargeableDetailComponent,
    ShipmentChargeableModalComponent,
    SalesGroupListComponent,
    SalesGroupDetailComponent,
    SalesGroupModalComponent,
    SalesTeamListComponent,
    SalesTeamDetailComponent,
    SalesTeamModalComponent,
    SalesmanListComponent,
    SalesmanDetailComponent,
    SalesmanModalComponent,
    SalesmanTeamListComponent,
    SalesmanTeamDetailComponent,
    SalesmanTeamModalComponent,
    SalesmanDeviceDetailComponent,
    SalesmanDeviceModalComponent,
    SalesmanTypeDetailComponent,
    SalesmanTypeModalComponent,
    SalesmanTypeListComponent,
    SalesmanDeviceListComponent
  ],
    imports: [
        CommonModule,
        SalesMarketingRoutingModule,
        AgGridModule,
        ComponentsModule,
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
        OneGridModule
    ],
  providers: [
    { provide: NgbOffcanvasConfig, useValue: { placement: 'end' } }
  ]
})
export class SalesMarketingModule {

  constructor(private licenseKeyService: LicenseKeyService) {

    LicenseManager.setLicenseKey(this.licenseKeyService.getAgGridLicenseKey());
  }
}
