import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Observable, OperatorFunction, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'app-cell-input-text',
  templateUrl: './cell-input-text.component.html',
  styleUrls: ['./cell-input-text.component.scss']
})
export class CellInputTextComponent implements ICellRendererAngularComp {

  value?: any;
  params: any;

  @Input() typeaheadFn?: (term: string) => Observable<any[]>;
  @Output() typeaheadSelect: EventEmitter<any> = new EventEmitter<any>();

  typeaheadSearching: boolean = false;

  typeahead: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    tap(() => this.typeaheadSearching = true),
    switchMap(term => {
      if (!term || term.trim() === '') {
        this.typeaheadSearching = false;
        return of([]);
      }
      return this.typeaheadFn ? this.typeaheadFn(term.trim()) : of([]);
    }),
    tap(() => this.typeaheadSearching = false)
  );

  agInit(params: any): void {

    this.params = params;

    if(this.params && this.params.value) {

      this.value = this.params?.value ?? null;
    }
  }

  refresh(params: ICellRendererParams) {

    return false;
  }

  public invokeTextChanged(event: any) {

    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowTextChanged({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.colDef.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.value
      });
    }
  }

  public invokeTitleLanguageAction(event: any) {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowTitleLanguageAction({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.value
      });
    }
  }

  public invokeCellInputTextAction(event: any) {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowCellInputTextAction({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.value
      });
    }
  }

  selectItemTypeaheadChanged(event: any) {
    if (event && event.item) {
      this.value = event.item;
      this.typeaheadSelect.emit(event.item);
      this.invokeTextChanged(event.item);
    }
  }

}
