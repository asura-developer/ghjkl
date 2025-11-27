import { ICellRendererParams } from '@ag-grid-community/core';
import {Component, Input} from '@angular/core';
import { NgbTypeaheadSelectItemEvent } from '@ng-bootstrap/ng-bootstrap';
import { Observable, OperatorFunction, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import {AgentService} from "../../pages/app/agent/agent.service";



@Component({
  selector: 'app-cell-input-type-ahead-text',
  templateUrl: './cell-input-type-ahead-text.component.html',
  styleUrl: './cell-input-type-ahead-text.component.scss'
})
export class CellInputTypeAheadTextComponent {

  value?: any;
  params: any;
  mainData: any;
  field: string = '';
  fieldLabel: string = '';

  typeaheadSearching: boolean = false;

  @Input() typeaheadFn?: (search: string) => Observable<any[]>;

  constructor(
    private agentService: AgentService,
  ){

  }

  typeahead: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.typeaheadSearching = true),
    switchMap((term) => {
      if (term.trim() === '') {
        this.typeaheadSearching = false;
        return of([]);
      }

      if (this.typeaheadFn) {
        return this.typeaheadFn(term.trim());
      }

      return term.trim().length > 0 ? this.agentService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : of([]);
    }),
    tap(() => this.typeaheadSearching = false),
  )

  selectItemTypeaheadChanged(result: NgbTypeaheadSelectItemEvent<any>) {
    if (result && result.item) {
      this.setItemTypeahead(result.item);
    } else {
      this.refillTypeahead();
    }
  }

  refillTypeahead() {
    let value = this.value ?? '';
    this.value = '';
    setTimeout(() => {
      this.value = value?.[this.params?.field];
    });
  }

  setItemTypeahead(item: any) {
    if (item && this.value != item[this.params?.field]) {
      this.mainData = item;
      this.value = item[this.params?.field] ?? '';
      this.invokeTextChanged(item);
      this.emitSelectedAgent();
    } else {
      this.refillTypeahead();
    }
    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }


  agInit(params: any): void {

    this.params = params;

    if (this.params && this.params.value) {
      this.value = typeof this.params.value === 'object' && this.params.value !== null
        ? this.params.value[this.params?.field] ?? ''
        : this.params.value;
    }

    if (this.params && this.params.typeaheadFn) {
      this.typeaheadFn = this.params.typeaheadFn;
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

  public invokeResetCellInputText(event: any) {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowResetCellInputText({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.value
      });
    }
  }

  /**
   * Returns the currently selected data object (or null if none is selected)
   */
  public getSelectedData(): any | null {
    if (this.mainData && typeof this.mainData === 'object') {
      return this.mainData;
    }
    return null;
  }

  /**
   * Emits the selected data object to the parent, similar to rowTextChanged
   */
  public emitSelectedAgent() {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.selectedDataChanged &&
        this.params.context.componentParent.selectedDataChanged({
          rowIndex: this.params.node.rowIndex,
          data: this.params.data,
          field: this.params.colDef.field,
          control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
          value: this.getSelectedData()
        });
    }
  }
}
