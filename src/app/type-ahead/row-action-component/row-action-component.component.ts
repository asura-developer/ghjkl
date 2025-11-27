import {Component} from '@angular/core';
import {CellRendererParams} from "../renderer/base-table.types";
import {OneCellRendererAngularComp} from "../renderer/base-cell-renderer";
import {NgClass, NgIf} from "@angular/common";

interface RowActionParams extends CellRendererParams {
  goto_list_status?: number;
  view_status?: number;
  document_status?: number;
  primary_status?: number;
  location_status?: number;
  disabled_action_status?: number;
  copy_status?: number;
  add_new_status?: number;
  goto_detail_status?: number;
  deleted_status?: number;
  delete_permission_status?: number;
  show_ddc_device_test?: number;
}

@Component({
  selector: 'app-row-action-component',
  standalone: true,
  imports: [
    NgClass,
    NgIf
  ],
  templateUrl: './row-action-component.component.html',
  styleUrl: './row-action-component.component.scss'
})
export class RowActionComponentComponent implements OneCellRendererAngularComp{

  public params!: RowActionParams;


  agInit(params: RowActionParams): void {
    this.params = params;
  }

  refresh(params: RowActionParams): boolean {
    this.params = params;
    return true;
  }

  invokeRowActionCopy(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionCopy({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionAddNew(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionAddNew({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionSelected(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionSelected({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionGotoDetail(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionGotoDetail({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionNext(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionNext({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionDeleted(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionDeleted({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionTestDevice(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionTestDevice({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionSetPrimary(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionSetPrimary({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionLocation(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionLocation({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  invokeRowActionDocument(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionDocument({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  invokeRowActionView(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionView({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionGotoList(): void {
    if (this.params.context && this.params.data) {
      this.params.context.componentParent.rowActionGotoList({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

}
