import { Component, EventEmitter, Input, Output } from '@angular/core';
import { OneRowNode } from '../../core/instants/one-row-node.class';
import { OneGridRowActionEvent } from '../../core/models/one-grid-types.model';
import { OneCellRendererParams, OneColumnDef } from '../../core/models/one-column-def-types.model';

@Component({
  selector: 'one-grid-row-action',
  templateUrl: './one-grid-row-action.component.html',
  styleUrl: './one-grid-row-action.component.scss'
})
export class OneGridRowActionComponent<T> {

  /**
   * Get Node & Cell Renderer From Parent Component
   */
  @Input() column: OneColumnDef<T>;
  @Input() node: OneRowNode<T>;
  @Input() masterDetail: boolean = false;
  @Input() masterNode: OneRowNode<T> = null;
  @Input() cellRendererParams: OneCellRendererParams<T>;
  @Input() allowedEdit: boolean = false;
  @Input() gridType: 'master' | 'detail' = null;
  @Input() context: any = null;

  /**
   * Bind Event to Parent Component
   */
  @Output() onRowGotoDetail = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowAddNew = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowInvoice = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowReimbursement = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowView = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowLocation = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowDocument = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowCopy = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowDelete = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowGotoList = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowOption = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowLanguage = new EventEmitter<OneGridRowActionEvent<T>>();

  /**
   * Trigger Invoke Click Event
   */
  invokeRowActionGotoDetail(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowGotoDetail.emit(data);
  }

  invokeRowActionAddNew(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowAddNew.emit(data);
  }

  invokeRowActionInvoice(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowInvoice.emit(data);
  }
  
  invokeRowActionReimbursement(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowReimbursement.emit(data);
  }

  invokeRowActionView(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowView.emit(data);
  }

  invokeRowActionLocation(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowLocation.emit(data);
  }

  invokeRowActionDocument(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowDocument.emit(data);
  }

  invokeRowActionCopy(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowCopy.emit(data);
  }

  invokeRowActionDelete(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowDelete.emit(data);
  }

  invokeRowActionGotoList(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowGotoList.emit(data);
  }

  invokeRowActionOption(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowOption.emit(data);
  }

  invokeRowActionLanguage(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let data: OneGridRowActionEvent = { node, column, data: node.data, rowIndex: node.rowIndex, gridType: null };

    if (this.masterDetail) {

      data = { ...data, gridType: this.gridType, masterNode: this.masterNode };
    }

    this.onRowLanguage.emit(data);
  }
}
