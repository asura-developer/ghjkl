import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { OneColumnDef } from '../../core/models/one-column-def-types.model';
import { Subject } from 'rxjs';
import { OneGridApi } from '../../core/instants/one-grid-api.class';
import { OneGridSelectionService } from '../../core/services/one-grid-selection.service';
import { OneSortModel } from '../../core/models/one-grid-types.model';

@Component({
  selector: 'one-grid-header',
  templateUrl: './one-grid-header.component.html',
  styleUrl: './one-grid-header.component.scss'
})
export class OneGridHeaderComponent<T> implements OnDestroy {

  @Input() scrollLeft = 0;
  @Input() allowedEdit: boolean = false;
  @Input() columnDefs: OneColumnDef<T>[];
  @Input() api!: OneGridApi<T>;
  @Input() selectionService: OneGridSelectionService;
  @Output() onColumnMoved = new EventEmitter<OneColumnDef<T>[]>();

  private sortModel: OneSortModel<T>[] = [];
  private destroy$ = new Subject<void>();

  /**
   * Option Menu Header
   */
  onHeaderMenuOptionClick(columnDef: OneColumnDef<T>) {
    
  }

  onHeaderMenuSortClick(colId: keyof T) {

    const currentSort = this.sortModel.find(s => s.colId === colId)?.sort ?? null;

    const nextSort = this.cycleSort(currentSort);

    this.sortModel = nextSort ? [{ colId, sort: nextSort }] : [];  

    this.api.onSortChanged(this.sortModel);
  }

  // Cycle Sorting Model
  private cycleSort(current: 'asc' | 'desc' | null): 'asc' | 'desc' | null {

    switch (current) {

      case null: return 'asc';

      case 'asc': return 'desc';

      case 'desc': return null;

      default: return null;
    }
  }

  /**
   * Clear All Subscriptions
   */
  ngOnDestroy(): void {

    this.destroy$.complete();
  }
}
