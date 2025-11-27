import { Injectable } from '@angular/core';
import { OneCheckboxState, RowSelectionMode } from '../models/one-event-types.model';

@Injectable()
export class OneGridSelectionService {

  private _selectedIds = new Set<string>();
  private _selectionMode: RowSelectionMode = null;

  public getSelectedIds(): Set<string> {

    return this._selectedIds;
  }

  public setSelectedIds(rowIds: string[]) {

    this._selectedIds = new Set(rowIds);
  }

  public getSelectionMode(): RowSelectionMode {

    return this._selectionMode;
  }

  public setSelectionMode(mode: RowSelectionMode) {

    this._selectionMode = mode;

    if (mode === 'single' && this._selectedIds.size > 1) {

      // keep only one if mode is single
      const first = this._selectedIds.values().next().value;

      this._selectedIds = new Set([first]);
    }
  }

  public toggleSelection(rowId: string, selected: boolean) {

    if (this._selectionMode === 'single') {

      this._selectedIds.clear();
    }

    selected ? this._selectedIds.add(rowId) : this._selectedIds.delete(rowId);
  }

  public toggleAllSelection(allIds: string[], selected: boolean) {

    selected ? this._selectedIds = new Set(allIds) : this._selectedIds.clear();
  }

  // Header Checkbox State
  public getSelectAllState(allIds: (string)[]): OneCheckboxState {

    if (this._selectedIds.size === 0) return 'unchecked';

    if (this._selectedIds.size === allIds.length) return 'checked';

    return 'indeterminate';
  }

  public selectAll(rowIds: string[]): void {

    this._selectedIds = new Set(rowIds);
  }

  public deselectAll(): void {

    this._selectedIds.clear();
  }
}
