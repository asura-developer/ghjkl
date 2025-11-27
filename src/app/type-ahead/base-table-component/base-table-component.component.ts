import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ComponentRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  QueryList,
  SimpleChanges,
  TrackByFunction,
  Type,
  ViewChildren,
  ViewContainerRef
} from '@angular/core';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {CellRendererFunc, CellRendererParams, ColDef, TableContext} from '../renderer/base-table.types';

@Component({
  selector: 'app-base-table-component',
  standalone: true,
  imports: [
    NgClass,
    NgForOf,
    NgIf
  ],
  templateUrl: './base-table-component.component.html',
  styleUrl: './base-table-component.component.scss'
})
export class BaseTableComponentComponent<TData = any> implements OnChanges, AfterViewInit, OnDestroy {
  @Input() columns: ColDef<TData>[] = [];

  @Input() rows: TData[] = [];

  @Input() context?: TableContext;

  @Output() selectionChanged = new EventEmitter<TData[]>();

  @ViewChildren('cellContainer', { read: ViewContainerRef })
  cellContainers!: QueryList<ViewContainerRef>;


  private componentCache = new Map<string, ComponentRef<any>>();

  private initialRenderComplete = false;


  private selectedRowIndices = new Set<number>();

  constructor(private cdr: ChangeDetectorRef) {}


  ngAfterViewInit(): void {
    this.renderAllCells();
    this.initialRenderComplete = true;
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Skip if view not yet initialized
    if (!this.initialRenderComplete) {
      return;
    }

    // Only re-render if relevant changes occurred
    if (this.shouldRerender(changes)) {
      // Clear selection if rows changed (prevent selecting wrong rows)
      if (changes['rows']) {
        this.selectedRowIndices.clear();
      }

      this.renderAllCells();
      this.cdr.markForCheck();
    }
  }


  ngOnDestroy(): void {
    this.destroyAllComponents();
  }


  private shouldRerender(changes: SimpleChanges): boolean {
    return !!(changes['columns'] || changes['rows']);
  }

  private getCellValue(row: TData, column: ColDef<TData>, rowIndex: number): any {
    if (ColDef.hasValueGetter(column)) {
      return column.valueGetter!({
        data: row,
        node: { rowIndex }
      });
    }
    return column.field ? (row as any)[column.field] : undefined;
  }

  private renderAllCells(): void {
    if (!this.cellContainers) {
      return;
    }

    const validCells = new Set<string>();
    const containers = this.cellContainers.toArray();
    let containerIndex = 0;

    // Render each cell
    for (let rowIndex = 0; rowIndex < this.rows.length; rowIndex++) {
      const row = this.rows[rowIndex];

      for (let colIndex = 0; colIndex < this.columns.length; colIndex++) {
        const column = this.columns[colIndex];
        const container = containers[containerIndex++];
        const cellKey = this.getCellKey(rowIndex, colIndex);

        validCells.add(cellKey);

        if (container) {
          this.renderCell(container, row, column, rowIndex, colIndex, cellKey);
        }
      }
    }

    // Clean up components for cells that no longer exist
    this.cleanupInvalidComponents(validCells);
  }

  private renderCell(
    container: ViewContainerRef,
    row: TData,
    column: ColDef<TData>,
    rowIndex: number,
    colIndex: number,
    cellKey: string
  ): void {
    // Clear previous content
    container.clear();

    // Get cell value
    const value = this.getCellValue(row, column, rowIndex);

    // Choose rendering strategy
    if (ColDef.hasCustomRenderer(column)) {
      if (ColDef.isComponentRenderer(column)) {
        // Strategy 1: Angular component
        this.renderDynamicComponent(container, row, column, value, rowIndex, colIndex, cellKey);
      } else {
        // Strategy 2: Function renderer
        this.renderFunctionComponent(container, column, value, row, rowIndex);
      }
    } else {
      // Strategy 3: Plain text
      this.renderPlainText(container, value);
    }
  }

  private renderDynamicComponent(
    container: ViewContainerRef,
    row: TData,
    column: ColDef<TData>,
    value: any,
    rowIndex: number,
    colIndex: number,
    cellKey: string
  ): void {
    // Destroy existing component if it exists
    const existingComponent = this.componentCache.get(cellKey);
    if (existingComponent) {
      this.safeDestroyComponent(existingComponent);
    }

    // Create new component instance
    const componentRef = container.createComponent(column.cellRenderer as Type<any>);

    // Build complete params object (merge static + dynamic)
    const params: CellRendererParams<TData> = {
      value,
      data: row,
      rowIndex,
      colIndex,
      node: { rowIndex },
      context: this.context,
      colDef: column,
      ...column.cellRendererParams // Spread static params from column definition
    };

    // Initialize component (AG Grid pattern)
    const instance = componentRef.instance;
    if ('agInit' in instance && typeof instance.agInit === 'function') {
      // Preferred: Use agInit method (AG Grid compatibility)
      instance.agInit(params);
    } else if ('params' in instance) {
      // Fallback: Set params property directly
      instance.params = params;
    }

    // Cache component for cleanup
    this.componentCache.set(cellKey, componentRef);

    // Trigger change detection for this component
    componentRef.changeDetectorRef.markForCheck();
  }

  private renderFunctionComponent(
    container: ViewContainerRef,
    column: ColDef<TData>,
    value: any,
    row: TData,
    rowIndex: number
  ): void {
    // Build params object
    const params: CellRendererParams<TData> = {
      value,
      data: row,
      rowIndex,
      colIndex: 0, // Not critical for function renderers
      node: { rowIndex },
      context: this.context,
      colDef: column,
      ...column.cellRendererParams,
    };

    // Execute renderer function and set result
    const result = (column.cellRenderer as CellRendererFunc)(params);
    const element = container.element.nativeElement;
    element.innerHTML = result || '';
  }

  private renderPlainText(container: ViewContainerRef, value: any): void {
    const displayValue = value !== null && value !== undefined ? String(value) : '';
    const element = container.element.nativeElement;
    element.textContent = displayValue;
  }

  private cleanupInvalidComponents(validCells: Set<string>): void {
    const cellsToRemove: string[] = [];

    this.componentCache.forEach((componentRef, cellKey) => {
      if (!validCells.has(cellKey)) {
        // Cell no longer exists, destroy its component
        this.safeDestroyComponent(componentRef);
        cellsToRemove.push(cellKey);
      }
    });

    // Remove from cache
    cellsToRemove.forEach(key => this.componentCache.delete(key));
  }


  private destroyAllComponents(): void {
    this.componentCache.forEach(componentRef => {
      this.safeDestroyComponent(componentRef);
    });
    this.componentCache.clear();
  }

  private safeDestroyComponent(componentRef: ComponentRef<any>): void {
    if (componentRef && !componentRef.hostView.destroyed) {
      componentRef.destroy();
    }
  }

  toggleRowSelection(rowIndex: number): void {
    if (this.selectedRowIndices.has(rowIndex)) {
      this.selectedRowIndices.delete(rowIndex);
    } else {
      this.selectedRowIndices.add(rowIndex);
    }
    this.emitSelectionChange();
    this.cdr.markForCheck();
  }

  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.selectedRowIndices.clear();
    } else {
      this.selectedRowIndices = new Set(this.rows.map((_, idx) => idx));
    }
    this.emitSelectionChange();
    this.cdr.markForCheck();
  }

  isRowSelected(rowIndex: number): boolean {
    return this.selectedRowIndices.has(rowIndex);
  }


  isAllSelected(): boolean {
    return this.selectedRowIndices.size === this.rows.length && this.rows.length > 0;
  }

  private emitSelectionChange(): void {
    const selectedRows = this.rows.filter((_, idx) => this.selectedRowIndices.has(idx));
    this.selectionChanged.emit(selectedRows);
  }


  getCellClass(column: ColDef<TData>): string | string[] | null {
    return column.cellClass || null;
  }


  private getCellKey(rowIndex: number, colIndex: number): string {
    return `${rowIndex}-${colIndex}`;
  }

  trackByRow: TrackByFunction<TData> = (index: number, row: any): any => {
    return (row as any).id !== undefined ? (row as any).id : index;
  };

  trackByColumn: TrackByFunction<ColDef<TData>> = (index: number, column: ColDef<TData>): any => {
    return column.field || column.headerName || index;
  };

  // ============================================================================
  // PUBLIC API FOR COMPONENT ACCESS (Advanced)
  // ============================================================================


  public getComponentRef(cellKey: string): ComponentRef<any> | undefined {
    return this.componentCache.get(cellKey);
  }


  public getComponentRefByIndex(rowIndex: number, colIndex: number): ComponentRef<any> | undefined {
    const cellKey = this.getCellKey(rowIndex, colIndex);
    return this.componentCache.get(cellKey);
  }

  public getRowComponents(rowIndex: number): ComponentRef<any>[] {
    const components: ComponentRef<any>[] = [];

    for (let colIndex = 0; colIndex < this.columns.length; colIndex++) {
      const componentRef = this.getComponentRefByIndex(rowIndex, colIndex);
      if (componentRef) {
        components.push(componentRef);
      }
    }

    return components;
  }

  public getAllComponents(): Map<string, ComponentRef<any>> {
    return new Map(this.componentCache);
  }

  public hasComponentAt(rowIndex: number, colIndex: number): boolean {
    const cellKey = this.getCellKey(rowIndex, colIndex);
    return this.componentCache.has(cellKey);
  }

  public refreshCell(rowIndex: number, colIndex: number): void {
    if (rowIndex >= this.rows.length || colIndex >= this.columns.length) {
      console.warn('Invalid cell coordinates for refresh');
      return;
    }

    const containers = this.cellContainers?.toArray();
    if (!containers) return;

    const containerIndex = rowIndex * this.columns.length + colIndex;
    const container = containers[containerIndex];

    if (container) {
      const row = this.rows[rowIndex];
      const column = this.columns[colIndex];
      const cellKey = this.getCellKey(rowIndex, colIndex);

      this.renderCell(container, row, column, rowIndex, colIndex, cellKey);
      this.cdr.markForCheck();
    }
  }

  public refreshRow(rowIndex: number): void {
    for (let colIndex = 0; colIndex < this.columns.length; colIndex++) {
      this.refreshCell(rowIndex, colIndex);
    }
  }
}
