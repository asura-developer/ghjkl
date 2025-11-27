import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OneGridComponent } from './components/one-grid/one-grid.component';
import { OneGridHeaderComponent } from './components/one-grid-header/one-grid-header.component';
import { OneGridBodyComponent } from './components/one-grid-body/one-grid-body.component';
import { OneGridCheckboxComponent } from './components/one-grid-checkbox/one-grid-checkbox.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { OneGridRowActionComponent } from './components/one-grid-row-action/one-grid-row-action.component';
import { OneGridPaginationComponent } from './components/one-grid-pagination/one-grid-pagination.component';
import { OneGridCheckboxHeaderComponent } from './components/one-grid-checkbox-header/one-grid-checkbox-header.component';
import { OneGridStatusComponent } from './components/one-grid-status/one-grid-status.component';
import { CellFieldValueEmptyPipe } from './core/pipes/cell-field-value-empty.pipe';
import { CellValueGetterPipe } from './core/pipes/cell-value-getter.pipe';
import { CellFieldValuePipe } from './core/pipes/cell-field-value.pipe';
import { OneGridCellGroupRendererComponent } from './components/one-grid-cell-group-renderer/one-grid-cell-group-renderer.component';
import { GridEmptyMessagePipe } from './core/pipes/grid-empty-message.pipe';
import { CellActionButtonVisiblePipe } from './core/pipes/cell-action-button-visible.pipe';
import { CellEditablePipe } from './core/pipes/cell-editable.pipe';
import { CellInvalidPipe } from './core/pipes/cell-invalid.pipe';
import { CellSelectedPipe } from './core/pipes/cell-selected.pipe';
import { CellActionButtonEnablePipe } from './core/pipes/cell-action-button-enable.pipe';
import { CellNumberValuePipe } from './core/pipes/cell-number-value.pipe';
import { CellDisableResolverPipe } from './core/pipes/cell-disable-resolver.pipe';
import { CellFieldPipe } from './core/pipes/cell-field.pipe';
import { CellLevelPaddingPipe } from './core/pipes/cell-level-padding.pipe';
import { CssTranslateHorizontalPipe } from './core/pipes/css-translate-horizontal.pipe';
import { ColumnSortStatePipe } from './core/pipes/column-sort-state.pipe';
import { GridPaddingNumberPipe } from './core/pipes/grid-padding-number.pipe';
import { HeaderCheckboxDisabledPipe } from './core/pipes/header-checkbox-disabled.pipe';
import { HeaderCheckboxCheckedPipe } from './core/pipes/header-checkbox-checked.pipe';
import { HeaderCheckboxIndeterminatePipe } from './core/pipes/header-checkbox-indeterminate.pipe';
import { CellStateRendererPipe } from './core/pipes/cell-state-renderer.pipe';
import { CellStateGroupRendererPipe } from './core/pipes/cell-state-group-renderer.pipe';
import { OneCellInputValidatorDirective } from './core/directives/one-cell-input-validator.directive';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { NgbHighlight, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { OneCellRendererComponentDirective } from './core/directives/one-cell-renderer-component.directive';

@NgModule({
  declarations: [
    OneGridComponent,
    OneGridHeaderComponent,
    OneGridBodyComponent,
    OneGridCheckboxComponent,
    OneGridCheckboxHeaderComponent,
    OneGridRowActionComponent,
    OneGridPaginationComponent,
    OneGridStatusComponent,
    OneGridCellGroupRendererComponent,
    CellFieldValueEmptyPipe,
    CellValueGetterPipe,
    CellFieldValuePipe,
    GridEmptyMessagePipe,
    CellActionButtonVisiblePipe,
    CellEditablePipe,
    CellInvalidPipe,
    CellSelectedPipe,
    CellActionButtonEnablePipe,
    CellNumberValuePipe,
    CellDisableResolverPipe,
    CellFieldPipe,
    CellLevelPaddingPipe,
    CssTranslateHorizontalPipe,
    ColumnSortStatePipe,
    GridPaddingNumberPipe,
    HeaderCheckboxDisabledPipe,
    HeaderCheckboxCheckedPipe,
    HeaderCheckboxIndeterminatePipe,
    CellStateRendererPipe,
    CellStateGroupRendererPipe,
    OneCellInputValidatorDirective,
    OneCellRendererComponentDirective,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ScrollingModule,
    NgbTypeahead,
    NgbHighlight,
    ReactiveFormsModule
],
  exports: [OneGridComponent]
})
export class OneGridModule { }
