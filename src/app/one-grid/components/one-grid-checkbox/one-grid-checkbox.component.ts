import { Component, Input } from '@angular/core';
import { OneRowNode } from '../../core/instants/one-row-node.class';
import { OneGridSelectionService } from '../../core/services/one-grid-selection.service';
import { OneGridEventService } from '../../core/services/one-grid-event.service';
import { OneGridApi } from '../../core/instants/one-grid-api.class';

@Component({
  selector: 'one-grid-checkbox',
  templateUrl: './one-grid-checkbox.component.html',
  styleUrl: './one-grid-checkbox.component.scss'
})
export class OneGridCheckboxComponent<T> {

  @Input() node: OneRowNode<T>;
  @Input() allowedEdit: boolean = false;
  @Input() api!: OneGridApi<T>;

  constructor(
    private selectionService: OneGridSelectionService,
    private eventService: OneGridEventService
  ) {}

  onToggleSelection(event: any) {

    const isChecked = event.target.checked;
    const { rowId, rowIndex, data } = this.node;
    const selectionMode = this.selectionService.getSelectionMode();

    if (selectionMode === 'single') {
      
      this.api.deselectAll();

      if (isChecked) {

        this.node.setSelected(true);
      }

      this.api.toggleSelection(rowId, isChecked);

    } else {

      // Multi-select mode
      this.selectionService.toggleSelection(rowId, isChecked);

      this.node.setSelected(isChecked);
    }

    this.node.cellStates = { ...this.node.cellStates };

    this.eventService.dispatchEvent('selectionChanged', { rowIndex, selected: isChecked, data, node: this.node });
  }
}
