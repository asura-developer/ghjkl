import { Component, EventEmitter, Input, Output } from '@angular/core';
import { OneRowNode } from '../../core/instants/one-row-node.class';
import { ExpansionChangedEvent } from '../../core/models/one-event-types.model';
import { OneDetailCellRendererParams } from '../../core/models/one-master-detail.model';

@Component({
  selector: 'one-grid-cell-group-renderer',
  templateUrl: './one-grid-cell-group-renderer.component.html',
  styleUrl: './one-grid-cell-group-renderer.component.scss'
})
export class OneGridCellGroupRendererComponent<T> {

  @Input() node: OneRowNode<T>;
  @Input() masterDetail: boolean = false;
  @Input() detailCellRendererParams: OneDetailCellRendererParams;
  @Output() expansionChanged = new EventEmitter<ExpansionChangedEvent<T>>();

  invokeChangedClick() {

    if (this.masterDetail && !this.node.expanded) {

      this.detailCellRendererParams.getDetailRowData({ data: this.node.data, node: this.node, successCallback: (rows) => { this.node.setDetailRowData(rows) }});
    }

    this.expansionChanged.emit({ rowIndex: this.node.rowIndex, data: this.node.data, node: this.node });
  }
}
