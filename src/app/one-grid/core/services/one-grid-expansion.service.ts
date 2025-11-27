import { Injectable } from '@angular/core';

@Injectable()
export class OneGridExpansionService {

  private _expandedIds = new Set<string>();
  private _collapsedIds = new Set<string>();

  getExpandedIds(): Set<string> {

    return this._expandedIds;
  }

  getCollapsedIds(): Set<string> {

    return this._collapsedIds;
  }

  toggleExpanded(rowId: string, expanded: boolean): void {

    if (expanded) {

      this._expandedIds.add(rowId);

      this._collapsedIds.delete(rowId);

    } else {

      this._expandedIds.delete(rowId);

      this._collapsedIds.add(rowId);
    }
  }

  isExpanded(rowId: string): boolean {

    return this._expandedIds.has(rowId);
  }

  isCollapsed(rowId: string): boolean {

    return this._collapsedIds.has(rowId);
  }

  clear(): void {

    this._expandedIds.clear();

    this._collapsedIds.clear();
  }
}
