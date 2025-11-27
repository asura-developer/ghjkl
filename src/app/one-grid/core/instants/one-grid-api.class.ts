import { OneColumnDef } from "../models/one-column-def-types.model";
import { OneRowNode } from "./one-row-node.class";
import { OneSortModel } from "../models/one-grid-types.model";
import { OneGridEventService } from "../services/one-grid-event.service";
import { OneGridSelectionService } from "../services/one-grid-selection.service";
import { OneValidationResult } from "../models/one-validation.model";
import { OneFilterModel } from "../models/one-filter.model";
import { OneGridExpansionService } from "../services/one-grid-expansion.service";
import { OneGetDetailRowDataParams } from "../models/one-master-detail.model";
import { OneGridRowService } from "../services/one-grid-row.service";
import { filterTreeNode } from "../../helpers/one-filter.helper";
import { getFieldValue } from "../../helpers/one-cell.helper";
import { OneGridCellService } from "../services/one-grid-cell.service";

export class OneGridApi<T = any> {

  // Core Features
  public apiType: 'master' | 'detail' = 'master';
  public rowNodes: OneRowNode<T>[] = [];
  public sortModel: OneSortModel<T>[] = [];
  private currentIndex: number = 0;
  private quickFilterValue: string = null;
  private activeFilters: OneFilterModel[] = [];
  private originalRowNodes: Map<string, OneRowNode<T>> = new Map();
  private destroyed: boolean = false;

  // Advanced Features
  private treeData: boolean = false;
  private treeDataChildrenField: string = null;
  private masterDetail: boolean = false;
  private groupDefaultExpanded: number = 0;

  // Common Services
  private rowService: OneGridRowService;
  private cellService: OneGridCellService;
  private eventService: OneGridEventService;
  private selectionService: OneGridSelectionService;
  private expansionService: OneGridExpansionService;

  // Helper Functions
  public getDetailRowData: (params: OneGetDetailRowDataParams) => void;

  constructor(
    gridApiType: 'master' | 'detail',
    masterDetail: boolean,
    treeData: boolean,
    eventService: OneGridEventService,
    selectionService: OneGridSelectionService,
    expansionService: OneGridExpansionService,
    rowService: OneGridRowService,
    cellService: OneGridCellService,
  ) {

    this.apiType = gridApiType;
    this.eventService = eventService;
    this.selectionService = selectionService;
    this.expansionService = expansionService;
    this.rowService = rowService;
    this.cellService = cellService;
    this.masterDetail = masterDetail;
    this.treeData = treeData;
  }

  /**
   * Create Row Node & Clear All State IDS
   */
  public setRowData(rowData: T[]) {

    const validRowIds = new Set<string>();

    // Clear All State IDS
    this.selectionService.deselectAll();
    this.expansionService.clear();

    // Build New Row Nodes
    this.buildRowNodes(rowData, null, 0, validRowIds);

    // Apply Filter
    this.applyFilters();

    // Remove invalid nodes from map
    for (const rowId of this.originalRowNodes.keys()) {

      if (!validRowIds.has(rowId)) {

        this.originalRowNodes.delete(rowId);
      }
    }
  }

  /**
   * Create Row Nodes & Not Clear State IDS
   */
  public updateRowData(rowData: T[]) {

    const validRowIds = new Set<string>();

    // Build New Row Nodes
    this.buildRowNodes(rowData, null, 0, validRowIds);

    // Apply Filter
    this.applyFilters();

    // Remove invalid nodes from map
    for (const rowId of this.originalRowNodes.keys()) {

      if (!validRowIds.has(rowId)) {

        this.originalRowNodes.delete(rowId);
      }
    }
  }

  /**
   * Recursive Build Row Nodes (Optimized)
   */
  private buildRowNodes<T>(
    rowData: T[],
    parent: OneRowNode<T> | null = null,
    level: number = 0,
    validRowIds: Set<string> = new Set(),
    expandedIds: Set<string> = new Set(this.expansionService.getExpandedIds()),
    collapsedIds: Set<string> = new Set(this.expansionService.getCollapsedIds()),
    selectedIds: Set<string> = new Set(this.selectionService.getSelectedIds())
  ): OneRowNode[] {

    if (parent === null) {
      this.rowNodes = [];
      this.currentIndex = 0;
    }

    if (!rowData?.length) return [];

    const nodes: OneRowNode<T>[] = [];

    for (const data of rowData) {

      const rowId = this.rowService.generateRowId(data, this.currentIndex);
      const children = (data as any)[this.treeDataChildrenField] || null;

      let node: OneRowNode = this.originalRowNodes.get(rowId);
      validRowIds.add(rowId);

      if (node) {

        node.data = data;
        node.setRowIndex(this.currentIndex);

      } else {

        node = new OneRowNode<T>(rowId, data, this.currentIndex);
        node.level = level;
        node.parent = parent;
        this.originalRowNodes.set(rowId, node);
      }

      const childrenExist = children && children?.length >= 0;

      node.group = this.masterDetail ? false : childrenExist;
      node.leaf = this.masterDetail ? true : !node.group;
      node.leafGroup = this.masterDetail ? false : (node.group && !childrenExist);
      node.expandable = this.masterDetail ? true : (node.group && !node.leafGroup);

      const defaultExpanded = node.expandable && (level < this.groupDefaultExpanded || this.groupDefaultExpanded === -1);
      node.setExpanded(expandedIds.has(rowId) ? true : collapsedIds.has(rowId) ? false : defaultExpanded);
      node.setSelected(selectedIds.has(rowId));
      node.setCellStates(this.cellService.generateCellStates(node, true));

      this.currentIndex++;
      this.rowNodes.push(node);
      nodes.push(node);

      if (this.masterDetail && node.expanded && !node.detailRowData) {

        setTimeout(() => this.getDetailRowData({ data, node: node, successCallback: (rows) => node!.setDetailRowData(rows) }));
      }

      node.children = this.treeData && childrenExist ? this.buildRowNodes(children || [], node, level + 1, validRowIds, expandedIds, collapsedIds, selectedIds) : [];
    }

    return nodes;
  }

  /**
   * Filter Feature
   */
  private applyFilters(): void {

    const filters = this.activeFilters;

    const quick = this.quickFilterValue?.toLowerCase() ?? '';

    this.rowNodes.forEach(node => filterTreeNode(node, filters, quick));

    setTimeout(() => this.refreshVisibleNodes());
  }

  /**
   * Update Row Nodes Display
   */
  private refreshVisibleNodes(): void {

    if (this.destroyed) return;

    const visibleNodes: OneRowNode[] = [];

    let rowNumber = 1;

    const visibilityCache = new Map<string, boolean>();

    for (const node of this.rowNodes) {

      const parentVisible = node.parent ? visibilityCache.get(node.parent.rowId) : true;

      const isVisible = node.visible && parentVisible && (!node.parent || node.parent.expanded);

      visibilityCache.set(node.rowId, isVisible);

      if (isVisible) {

        node.cellStates['rowNumber'] = { type: 'text', value: rowNumber++ };

        node.cellStates = { ...node.cellStates };

        visibleNodes.push(node);

      } else {

        node.cellStates['rowNumber'] = { type: 'none', value: null };
      }
    }

    this.eventService.dispatchEvent('rowDataChanged', { rowNodes: visibleNodes });
  }

  /**
   * Sorting Model Feature
   */
  public onSortChanged(sortModel: OneSortModel<T>[]) {

    this.sortModel = sortModel;

    this.applySorting();

    this.eventService.dispatchEvent('sortChanged', { rowNodes: this.rowNodes });
  }

  private applySorting(): void {

    if (this.sortModel.length === 0) {

      this.rowNodes = [...this.originalRowNodes.values()];

      return;
    }

    this.rowNodes = [...this.originalRowNodes.values()].sort((a, b) => {

      for (const sortItem of this.sortModel) {

        const { colId, sort } = sortItem;
        const valA = getFieldValue(a.data, colId as string);
        const valB = getFieldValue(b.data, colId as string);
        const comparisonResult = this.compareValues(valA, valB, sort);

        if (comparisonResult !== 0) {

          return comparisonResult;
        }
      }
      return 0;
    });
  }

  private compareValues(valA: any, valB: any, sortDirection: 'asc' | 'desc'): number {

    if (valA === null && valB === null) return 0;
    if (valA === null) return sortDirection === 'asc' ? 1 : -1;
    if (valB === null) return sortDirection === 'asc' ? -1 : 1;

    if (typeof valA === 'string' && typeof valB === 'string') {

      const comparison = valA.localeCompare(valB, undefined, { numeric: true });
      return sortDirection === 'asc' ? comparison : -comparison;
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  }

  /**
   * Row Selection Feature (Optimized)
   */
  public selectAll(): void {

    const rowIds: string[] = [];

    this.originalRowNodes.forEach(node => {

      node.setSelected(true);

      node.cellStates = { ...node.cellStates };

      rowIds.push(node.rowId);
    });

    this.selectionService.selectAll(rowIds);

    this.eventService.dispatchEvent('selectionChanged', { allNodesNotSelected: false, allNodesSelected: true, selected: true, node: null });
  }

  /**
   * Deselect all nodes (optimized)
   */
  public deselectAll(): void {

    this.originalRowNodes.forEach(node => {

      node.setSelected(false);

      node.cellStates = { ...node.cellStates };
    });

    this.selectionService.deselectAll();

    this.eventService.dispatchEvent('selectionChanged', {
      allNodesNotSelected: true,
      allNodesSelected: false,
      selected: false,
      node: null
    });
  }


  public toggleSelection(rowId: string, selected: boolean): void {

    const node = this.getRowNodeById(rowId);

    if (node) {

      node.setSelected(selected);

      this.selectionService.toggleSelection(rowId, selected);
    }
  }

  public setSelectedById(rowId: string) {

    const node = this.getRowNodeById(rowId);

    if (node) {

      if (this.selectionService.getSelectionMode() === 'single') {

        this.rowNodes.forEach(rowNode => rowNode.setSelected(rowNode.rowId === node.rowId));

        this.originalRowNodes.forEach(rowNode => rowNode.setSelected(rowNode.rowId === node.rowId));

      } else {

        node.setSelected(true);
      }

      this.selectionService.toggleSelection(rowId, true);

      this.eventService.dispatchEvent('selectionChanged', { node, selected: true });
    }
  }

  public setSelectedByIds(rowIds: string[]) {

    rowIds.forEach(rowId => {

      const node = this.originalRowNodes.get(rowId);

      if (node) {

        node.setSelected(true);
        
        this.selectionService.toggleSelection(rowId, true);
      }
    });

    this.eventService.dispatchEvent('selectionChanged', { node: null });
  }

  /**
   * Get & Set Functions
   */
  public getAllRowNodes(): OneRowNode<T>[] {

    return this.rowNodes?.length > 0 ? [...this.rowNodes] : [];
  }

  public getRowDataSelected(): T[] {

    return this.rowNodes.filter(node => node.selected).map(node => ({ ...node.data }));
  }

  public getSelectedRowNodes(): OneRowNode<T>[] {

    const nodes = this.rowNodes.filter(node => node.selected);

    return nodes && nodes.length > 0 ? [...nodes] : [];
  }

  /**
   * Column filters
   */
  public getFilterModel(): OneFilterModel[]{

    return this.activeFilters;
  }

  public setFilterModel(model: OneFilterModel[]): void {

    this.activeFilters = model;

    this.applyFilters();
  }

  public filterActive(field: string): boolean {

    return this.activeFilters.some(f => f.field === field && f.conditions.length > 0);
  }

  /**
   * Quick filter
   */
  public setQuickFilter(value: string): void {

    this.quickFilterValue = (value || '').toLowerCase();

    this.applyFilters();
  }

  /**
   * Validation Feature
   */
  public validateRow<T>(row: T, columns: OneColumnDef<T>[]): Record<string, string> {

    const errors: Record<string, string> = {};

    columns.forEach(col => {

      // Only check columns with validationRule
      if (!col.validationRules || col.validationRules.length === 0) return;

      const rules = col.validationRules;

      for (const rule of rules) {

        const error = rule(row[col.field], row);

        if (error) {

          errors[col.field as string] = error;

          break; // stop at first error for this column
        }
      }
    });

    return errors;
  }

  /**
   * Validate all rows and return both errors and a flag indicating if there are any errors
   */
  public validateAllRows<T>(rowData: T[], columns: OneColumnDef<T>[]): OneValidationResult<T> {

    const allErrors = rowData.map(row => {

      const errors: Record<string, string> = {};

      columns.forEach(col => {

        if (!col.validationRules || col.validationRules.length === 0) return;

        for (const rule of col.validationRules) {

          const error = rule(row[col.field], row);

          if (error) {

            errors[col.field as string] = error;

            break;
          }
        }
      });

      return errors;
    });

    const hasErrors = allErrors.some(err => Object.keys(err).length > 0);

    return { errors: allErrors, valid: !hasErrors, invalid: hasErrors };
  }

  /** Traverse all nodes */
  public forEachNode(callback: (node: OneRowNode<T>, index: number) => void) {

    const visit = (nodes: OneRowNode<T>[]) => {

      nodes.forEach((node, index) => {

        callback(node, index);

        if (node?.children?.length) visit(node.children);
      });
    };

    visit(this.rowNodes);
  }

  /** Traverse only leaf nodes */
  public forEachLeafNode(callback: (node: OneRowNode<T>, index: number) => void) {

    let leafIndex = 0;

    const visit = (nodes: OneRowNode<T>[]) => {

      nodes.forEach(node => {

        if (node.leaf) {

          callback(node, leafIndex++);
          
        } else if (node.group && node?.children?.length) {

          visit(node.children);
        }
      });
    };

    visit(this.rowNodes);
  }

  public getRowNodeById(rowId: string): OneRowNode<T> {

    return this.originalRowNodes.get(rowId);
  }

  /**
   * Expand/collapse a node
   */
  public setTreeDataChildrenField(field: string) {

    this.treeDataChildrenField = field;
  }

  public setGroupDefaultExpanded(defaultExpanded: number) {

    this.groupDefaultExpanded = defaultExpanded;
  }

  public toggleExpandAll(expanded: boolean) {

    this.forEachNode(node => {

      node.setExpanded(expanded);

      this.selectionService.toggleSelection(node.rowId, expanded);
    });
  }

  public setExpandedById(rowId: string, expanded: boolean) {
    
    const node = this.originalRowNodes.get(rowId);

    if (node) {

      node.setExpanded(expanded);

      this.expansionService.toggleExpanded(rowId, expanded);
    }

    this.refreshVisibleNodes();
  }

  public setExpandedByIds(rowIds: string[], expanded: boolean) {

    if (rowIds && rowIds.length > 0) {

      for(let rowId of rowIds) {

        const node = this.originalRowNodes.get(rowId);

        if (node) {

          node.setExpanded(expanded);

          this.expansionService.toggleExpanded(rowId, expanded);
        }
      }

      this.refreshVisibleNodes();
    }
  }

  public getExpandedByIds (): string[] {

    return Array.from(this.expansionService.getExpandedIds());
  }

  /**
   * Master Detail Feature
   */
  public setDetailRowData(rowNode: OneRowNode<T>, detailData: any[]) {

    rowNode.detailRowData = detailData;
  }

  public setGetDetailRowData(getDetailRowData: (params: OneGetDetailRowDataParams) => void) {

    this.getDetailRowData = getDetailRowData;
  }

  public destroy(): void {

    if (this.destroyed) return;

    this.destroyed = true;

    this.rowNodes.forEach(node => {
      node.children = [];
      node.parent = null;
    });

    this.rowNodes = [];
    this.originalRowNodes.clear();
    this.currentIndex = null;

    // Clear service
    if (this.selectionService) {
      this.selectionService.deselectAll();
    }
    this.selectionService = null as any;

    if (this.expansionService) {
      this.expansionService.clear();
    }
    this.expansionService = null as any;

    if (this.eventService) {
      this.eventService.destroyAllListeners?.();
    }
    this.eventService = null as any;

    this.rowService = null as any;
    this.cellService = null as any;

    // Clear filters, sorting, context
    this.activeFilters = [];
    this.quickFilterValue = null;
    this.sortModel = [];

    // Clear master/detail/treeData
    this.masterDetail = false;
    this.treeData = false;
    this.treeDataChildrenField = '';
    this.groupDefaultExpanded = 0;
  }
}
