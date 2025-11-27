import { NgModule } from '@angular/core';
import { GridPaginationComponent } from './grid-pagination/grid-pagination.component';
import { ContentHeaderComponent } from './content-header/content-header.component';
import { RowDateTimeComponent } from './row-datetime/row-datetime.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FormsModule } from '@angular/forms';
import { RowConfigComponent } from './row-config/row-config.component';
import { CellMethodUrlComponent } from './cell-method-url/cell-method-url.component';
import { CellStatusComponent } from './cell-status/cell-status.component';
import { CellInputTextComponent } from './cell-input-text/cell-input-text.component';
import { RowCustomerBuildingStatusComponent } from './row-customer-building-status/row-customer-building-status.component';
import { RowCheckIOOperationComponent } from './row-checkio-operation/row-checkio-operation.component';
import { RowMeterOperationComponent } from './row-meter-operation/row-meter-operation.component';
import { CellEnableStatusComponent } from './cell-enable-status/cell-enable-status.component';
import { CellActiveStatusComponent } from './cell-active-status/cell-active-status.component';
import { CommonModule } from '@angular/common';
import { SingleImageUploadComponent } from './single-image-upload/single-image-upload.component';
import { CellProfileComponent } from './cell-profile/cell-profile.component';
import { CellScheduleComponent } from './cell-schedule/cell-schedule.component';
import { CellUniqueSalesTeamComponent } from './cell-unique-sales-team/cell-unique-sales-team.component';
import { CellLocationSelectionComponent } from './cell-location-selection/cell-location-selection.component';
import { NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { CellLocationSelectModalComponent } from './cell-location-select-modal/cell-location-select-modal.component';
import { CellClickableLocationComponent } from './cell-clickable-location/cell-clickable-location.component';
import { CellOptionSelectorComponent } from './cell-option-selector/cell-option-selector.component';
import { CellDualInputValueComponent } from './cell-dual-input-value/cell-dual-input-value.component';
import { CellCommodityTypeComponent } from './cell-commodity-type/cell-commodity-type.component';
import { CellModalSectionComponent } from './cell-modal-section/cell-modal-section.component';
import { DirectivesModule } from '../directives/directives.module';
import { DragDropFileDirective } from './drag-drop-file/drag-drop-file.directive';
import { DragDropFileComponent } from './drag-drop-file/drag-drop-file.component';
import { CellSalesTeamTitleComponent } from './cell-sales-team-title/cell-sales-team-title.component';
import { CellSelectEnableStatusComponent } from './cell-select-enable-status/cell-select-enable-status.component';
import { CellInputTypeAheadTextComponent } from './cell-input-type-ahead-text/cell-input-type-ahead-text.component';

@NgModule({
  declarations: [
    RowCheckIOOperationComponent,
    GridPaginationComponent,
    ContentHeaderComponent,
    RowDateTimeComponent,
    RowConfigComponent,
    CellMethodUrlComponent,
    CellStatusComponent,
    CellInputTextComponent,
    RowCustomerBuildingStatusComponent,
    RowMeterOperationComponent,
    CellEnableStatusComponent,
    CellActiveStatusComponent,
    SingleImageUploadComponent,
    CellProfileComponent,
    CellScheduleComponent,
    CellUniqueSalesTeamComponent,
    CellLocationSelectionComponent,
    CellLocationSelectModalComponent,
    CellClickableLocationComponent,
    CellOptionSelectorComponent,
    CellDualInputValueComponent,
    CellCommodityTypeComponent,
    CellModalSectionComponent,
    DragDropFileComponent,
    CellSalesTeamTitleComponent,
    CellSelectEnableStatusComponent,
    CellInputTypeAheadTextComponent,
  ],
  imports: [
    CommonModule,
    FontAwesomeModule,
    FormsModule,
    NgbTypeaheadModule,
    DirectivesModule,
    DragDropFileDirective
  ],
  exports: [
    GridPaginationComponent,
    ContentHeaderComponent,
    SingleImageUploadComponent,
    DragDropFileComponent
  ]
})
export class ComponentsModule { }
