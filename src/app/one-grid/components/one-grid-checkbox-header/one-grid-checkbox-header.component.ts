import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { OneGridSelectionService } from '../../core/services/one-grid-selection.service';
import { OneRowNode } from '../../core/instants/one-row-node.class';
import { OneGridApi } from '../../core/instants/one-grid-api.class';
import { OneGridEventService } from '../../core/services/one-grid-event.service';
import { OneCheckboxState, RowSelectionMode } from '../../core/models/one-event-types.model';

@Component({
  selector: 'one-grid-checkbox-header',
  templateUrl: './one-grid-checkbox-header.component.html',
  styleUrl: './one-grid-checkbox-header.component.scss'
})
export class OneGridCheckboxHeaderComponent<T> implements AfterViewInit {

  @Input() api!: OneGridApi<T>;
  @Input() allowedEdit: boolean = false;

  public state: OneCheckboxState = 'unchecked';
  public rowNodes: OneRowNode<T>[] = [];
  public selectionMode: RowSelectionMode = 'multiple';

  constructor(
    private eventService: OneGridEventService,
    private selectionService: OneGridSelectionService
  ) { }

  ngAfterViewInit(): void {
    
    this.rowNodes = this.api.getAllRowNodes();

    this.selectionMode = this.selectionService.getSelectionMode();

    this.eventService.addEventListener('selectionChanged', (payload) => {
      
      this.rowNodes = this.api.getAllRowNodes();

      const rowIds = this.rowNodes && this.rowNodes.length > 0 ? this.rowNodes.map(node => node.rowId) : [];

      this.state = this.selectionService.getSelectAllState(rowIds);
    });

    this.eventService.addEventListener('rowDataChanged', (payload) => {
 
      this.rowNodes = payload.rowNodes;

      const rowIds = this.rowNodes && this.rowNodes.length > 0 ? this.rowNodes.map(node => node.rowId) : [];

      this.state = this.selectionService.getSelectAllState(rowIds);
    });
  }

  toggleSelectionAll(event: any) {

    if (this.selectionMode === 'single') return;

    const checked = event.target.checked;

    if (this.rowNodes && this.rowNodes.length > 0) {

      if (checked) {

        this.api.selectAll();

      } else {

        this.api.deselectAll();
      }
    }
  }
}
