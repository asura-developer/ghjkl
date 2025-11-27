import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MiscellaneousRoutingModule} from './miscellaneous-routing.module';
import {MiscellaneousHomeComponent} from './miscellaneous-home/miscellaneous-home.component';
import {CommodityTypeListComponent} from './commodityType/commodity-type-list/commodity-type-list.component';
import {CommodityTypeDetailComponent} from './commodityType/commodity-type-detail/commodity-type-detail.component';
import {CommodityListComponent} from './commodity/commodity-list/commodity-list.component';
import {CommodityDetailComponent} from './commodity/commodity-detail/commodity-detail.component';
import {CommodityTypeModalComponent} from './commodityType/commodity-type-modal/commodity-type-modal.component';
import {AgGridModule} from '@ag-grid-community/angular';
import {
  NgbCarouselModule,
  NgbCollapseModule,
  NgbModule,
  NgbNavModule,
  NgbTooltipModule,
  NgbTypeahead
} from '@ng-bootstrap/ng-bootstrap';
import {ComponentsModule} from 'src/app/components/components.module';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgxEchartsModule} from 'ngx-echarts';
import {AccountModule} from '../account/account.module';
import {ModuleRegistry} from '@ag-grid-community/core';
import {LicenseManager} from '@ag-grid-enterprise/core';
import {ClientSideRowModelModule} from '@ag-grid-community/client-side-row-model';
import {ClipboardModule} from '@ag-grid-enterprise/clipboard';
import {MenuModule} from '@ag-grid-enterprise/menu';
import {RangeSelectionModule} from '@ag-grid-enterprise/range-selection';
import {CheckPointListComponent} from './check-point/check-point-list/check-point-list.component';
import {CheckPointDetailComponent} from './check-point/check-point-detail/check-point-detail.component';
import {LicenseKeyService} from 'src/app/data/services/license-key.service';
import {DirectivesModule} from 'src/app/directives/directives.module';
import {TranslateModule} from '@ngx-translate/core';
import {CustomerSectorListComponent} from './customer-sector/customer-sector-list/customer-sector-list.component';
import {CustomerSectorDetailComponent} from './customer-sector/customer-sector-detail/customer-sector-detail.component';
import {CustomerSectorModalComponent} from './customer-sector/customer-sector-modal/customer-sector-modal.component';
import {CheckPointModalComponent} from './check-point/check-point-modal/check-point-modal.component';
import {OneGridModule} from "../../one-grid/one-grid.module";
import {ProvinceModalComponent} from './location/province-modal/province-modal.component';
import {ProvinceDetailComponent} from "./location/province-detail/province-detail.component";
import {DistrictListComponent} from "./location/district-list/district-list.component";
import {DistrictModalComponent} from './location/district-modal/district-modal.component';
import {DistrictDetailComponent} from "./location/district-detail/district-detail.component";
import {CommuneListComponent} from './location/commune-list/commune-list.component';
import {VillageDetailComponent} from './location/village-detail/village-detail.component';
import {CountryDetailComponent} from "./location/country-detail/country-detail.component";
import {ProvinceListComponent} from "./location/province-list/province-list.component";
import {VillageListComponent} from "./location/village-list/village-list.component";
import {VillageModalComponent} from "./location/village-modal/village-modal.component";
import {CommuneModalComponent} from "./location/commune-modal/commune-modal.component";
import {CommuneDetailComponent} from "./location/commune-detail/commune-detail.component";
import {CountryModalComponent} from "./location/country-modal/country-modal.component";
import {CountryListComponent} from "./location/country-list/country-list.component";

// Register the required feature modules with the Grid
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ClipboardModule,
  MenuModule,
  RangeSelectionModule
]);

@NgModule({
  declarations: [
    MiscellaneousHomeComponent,
    CommodityTypeListComponent,
    CommodityTypeDetailComponent,
    CommodityTypeModalComponent,
    CommodityListComponent,
    CommodityDetailComponent,
    CheckPointListComponent,
    CheckPointDetailComponent,
    CustomerSectorListComponent,
    CustomerSectorDetailComponent,
    CustomerSectorModalComponent,
    CheckPointModalComponent,
    CountryListComponent,
    CountryModalComponent,
    CountryDetailComponent,
    ProvinceListComponent,
    ProvinceModalComponent,
    ProvinceDetailComponent,
    DistrictListComponent,
    DistrictModalComponent,
    DistrictDetailComponent,
    CommuneListComponent,
    CommuneDetailComponent,
    CommuneModalComponent,
    VillageListComponent,
    VillageModalComponent,
    VillageDetailComponent,
  ],
    imports: [
        CommonModule,
        FormsModule,
        MiscellaneousRoutingModule,
        ComponentsModule,
        AgGridModule,
        NgbCollapseModule,
        FormsModule,
        ReactiveFormsModule,
        AccountModule,
        NgbCarouselModule,
        NgbModule,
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
        TranslateModule,
        OneGridModule
    ]
})
export class MiscellaneousModule {

  constructor(private licenseKeyService: LicenseKeyService) {

    LicenseManager.setLicenseKey(this.licenseKeyService.getAgGridLicenseKey());
  }
}
