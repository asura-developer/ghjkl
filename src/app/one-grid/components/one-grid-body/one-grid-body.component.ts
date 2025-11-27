import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { OneColumnDef } from '../../core/models/one-column-def-types.model';
import { OneRowNode } from '../../core/instants/one-row-node.class';
import { OneGridApi } from '../../core/instants/one-grid-api.class';
import { Subscription } from 'rxjs';
import { OneGridGetRowIdParams, OneGridRowActionEvent } from '../../core/models/one-grid-types.model';
import { OneGridEventService } from '../../core/services/one-grid-event.service';
import { ExpansionChangedEvent } from '../../core/models/one-event-types.model';
import { OneDetailCellRendererParams } from '../../core/models/one-master-detail.model';
import { CellEditablePipe } from '../../core/pipes/cell-editable.pipe';
import { getCellField, getFieldValue } from '../../helpers/one-cell.helper';
import { OneGridCellService } from '../../core/services/one-grid-cell.service';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';

@Component({
  selector: 'one-grid-body',
  templateUrl: './one-grid-body.component.html',
  styleUrl: './one-grid-body.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CellEditablePipe],
})
export class OneGridBodyComponent<T> implements OnChanges, AfterViewInit, OnDestroy {

  /**
   * Core Properties
  */
  @ViewChild('bodyRef') bodyRef!: ElementRef;
  @Input() columnDefs: OneColumnDef<T>[] = [];
  @Input() rowData: T[] = [];
  @Input() rowNumber: boolean;
  @Input() api!: OneGridApi<T>;
  @Input() pagination: boolean = false;
  @Input() allowedEdit: boolean = false;
  @Input() submitted: boolean = false;
  @Input() context: any = null;
  @Input() getRowId: (params: OneGridGetRowIdParams<T>) => string;
  @Input() cellRenderer: boolean = false;
  @ViewChild(CdkVirtualScrollViewport) viewport: CdkVirtualScrollViewport;

  /**
   * Master Detail Properties
   */
  @Input() gridType: 'master' | 'detail' = 'master';
  @Input() masterDetail: boolean = false;
  @Input() masterNode: OneRowNode<T> = null;
  @Input() detailRowHeight: number = null;
  @Input() detailRowMaxHeight: number = null;
  @Input() detailRowAutoHeight: boolean = false;
  @Input() detailCellRendererParams: OneDetailCellRendererParams;

  /**
   * Tree Data Properties
   */
  @Input() treeData: boolean = false;
  @Input() treeDataChildrenField: string;
  @Input() autoGroupColumnDef: OneColumnDef<T>;
  @Input() groupDefaultExpanded: number = -1;

  /**
   * Passing Row Action Events to Parent
   */
  @Output() onRowGotoDetail = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowAddNew = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowInvoice = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowReimbursement = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowView = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowCopy = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowLocation = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowDocument = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowDelete = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowGotoList = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowOption = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowLanguage = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() expansionChanged = new EventEmitter<ExpansionChangedEvent<T>>();
  @Output() bodyScroll = new EventEmitter<number>();

  /**
   * Selection Range Variables
   */
  protected visibleRowNodes: OneRowNode<T>[] = [];
  protected selectedCells = new Set<string>();
  private isMouseDown = false;
  private startCell: { row: number; field: string } | null = null;
  private lastScrollLeft = 0;
  private cellEditablePipe = new CellEditablePipe();
  private subscriptions = new Subscription();

  constructor(
    protected cellService: OneGridCellService,
    private eventService: OneGridEventService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnChanges(changes: SimpleChanges): void {

    if (changes['rowData']) {

      this.treeData || this.masterDetail ? this.api.updateRowData(this.rowData) : this.api.setRowData(this.rowData);

      this.cdr.markForCheck();
    }
  }

  ngAfterViewInit(): void {

    this.subscriptions.add(this.eventService.addEventListener('rowDataChanged', (payload) => {

      this.visibleRowNodes = payload.rowNodes;

      if (payload.rowNodes && payload.rowNodes.length > 0) {

        if (this.viewport) {

          this.viewport.checkViewportSize();
        }

        this.cdr.markForCheck();
      }
    }));

    this.subscriptions.add(this.eventService.addEventListener('sortChanged', (payload) => {

      this.visibleRowNodes = payload.rowNodes;
      
      this.cdr.markForCheck();
    }));

    this.subscriptions.add(this.eventService.addEventListener('selectionChanged', (payload) => {

      if (payload) {

        this.cdr.markForCheck();
      }
    }));
  }

  onBodyScroll(event: Event) {
    
    const scrollLeft = (event.target as HTMLElement).scrollLeft;

    if (scrollLeft !== this.lastScrollLeft) {

      this.lastScrollLeft = scrollLeft;

      this.bodyScroll.emit(scrollLeft);
      return;
    }
  }

  /**
   * Track Rendering Row Node By Row ID
   */
  trackByRowId(index: number, node: OneRowNode<T>): string {

    return node.rowId;
  }

  /**
   * Cell Selection Range Feature
   */
  startSelection(rowIndex: number, field: string) {

    this.isMouseDown = true;
    this.startCell = { row: rowIndex, field };
    this.selectedCells.clear();
    this.selectedCells = new Set(this.selectedCells).add(getCellField(rowIndex, field));
  }

  extendSelection(rowIndex: number, field: string) {

    if (!this.isMouseDown || !this.startCell) return;

    const colIndexStart = this.columnDefs.findIndex(colDef => colDef.field === this.startCell!.field);
    const colIndexEnd = this.columnDefs.findIndex(colDef => colDef.field === field);

    const rowStart = Math.min(this.startCell.row, rowIndex);
    const rowEnd = Math.max(this.startCell.row, rowIndex);

    const colStart = Math.min(colIndexStart, colIndexEnd);
    const colEnd = Math.max(colIndexStart, colIndexEnd);

    this.selectedCells.clear();

    for (let r = rowStart; r <= rowEnd; r++) {

      for (let c = colStart; c <= colEnd; c++) {

        this.selectedCells = new Set(this.selectedCells).add(getCellField(r, this.columnDefs[c].field));
      }
    }
  }

  endSelection() {

    this.isMouseDown = false;
    this.startCell = null;
  }

  isCellSelected(row: number, field: string): boolean {

    return this.selectedCells.has(getCellField(row, field));
  }

  /**
   * Clear Cells Selected
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    if (this.bodyRef?.nativeElement) {

      const clickedInside = this.bodyRef.nativeElement.contains(event.target);

      if (!clickedInside) {

        this.selectedCells.clear();
      }
    }
  }

  /**
   * Selection Range Event Hold Mouse Click
   */
  @HostListener('document:mouseup')
  onGlobalMouseUp() {

    this.endSelection();
  }

  /**
   * Listen Copy Clipboard Event
   */
  @HostListener('document:copy', ['$event'])
  onGlobalCopy(event: ClipboardEvent) {

    event.preventDefault();

    if (this.selectedCells.size > 0) {

      const text = this.buildClipboardText();

      event.clipboardData?.setData('text/plain', text);

      this.selectedCells.forEach(cellId => {

        const cellElement = document.querySelector(`[data-cell-id="${cellId}"]`);

        if (cellElement) {

          cellElement.classList.add('one-cell-copied');

          setTimeout(() => cellElement.classList.remove('one-cell-copied'), 400);
        }
      });
    }
  }

  /**
   * Build Copy Cell Text to Clipboard
   */
  private buildClipboardText(): string {

    if (!this.selectedCells.size) return '';

    const selected = Array.from(this.selectedCells).map(key => {

      const [rowStr, field] = key.split('--');

      return { row: +rowStr, field };
    });

    const selectedRows = selected.map(s => s.row);
    const selectedCols = selected.map(s => this.columnDefs.findIndex(c => c.field === s.field));

    const rowStart = Math.min(...selectedRows);
    const rowEnd = Math.max(...selectedRows);

    const colStart = Math.min(...selectedCols);
    const colEnd = Math.max(...selectedCols);

    const selectedFields = this.columnDefs.slice(colStart, colEnd + 1).map(c => c.field);
    const clipboardLines: string[] = [];

    for (let rs = rowStart; rs <= rowEnd; rs++) {

      const rowData = this.rowData[rs];

      const line = selectedFields.map(field => {

        const key = `${rs}--${field}`;

        if (this.selectedCells.has(key)) {

          const value = getFieldValue(rowData, field);

          return value !== undefined && value !== null ? value : '';

        } else {

          return '';
        }
      }).join('\t');

      clipboardLines.push(line);
    }

    return clipboardLines.join('\n');
  }

  /**
   * Binding Events Row Action to Parent
   */
  invokeRowActionGotoDetail(event: OneGridRowActionEvent<T>) {

    this.onRowGotoDetail.emit(event);
  }

  invokeRowActionAddNew(event: OneGridRowActionEvent<T>) {

    this.onRowAddNew.emit(event);
  }

  invokeRowActionInvoice(event: OneGridRowActionEvent<T>) {

    this.onRowInvoice.emit(event);
  }
  
  invokeRowActionReimbursement(event: OneGridRowActionEvent<T>) {

    this.onRowReimbursement.emit(event);
  }

  invokeRowActionView(event: OneGridRowActionEvent<T>) {

    this.onRowView.emit(event);
  }

  invokeRowActionLocation(event: OneGridRowActionEvent<T>) {

    this.onRowLocation.emit(event);
  }

  invokeRowActionDocument(event: OneGridRowActionEvent<T>) {

    this.onRowDocument.emit(event);
  }

  invokeRowActionCopy(event: OneGridRowActionEvent<T>) {

    this.onRowCopy.emit(event);
  }

  invokeRowActionDelete(event: OneGridRowActionEvent<T>) {

    this.onRowDelete.emit(event);
  }

  invokeRowActionGotoList(event: OneGridRowActionEvent<T>) {

    this.onRowGotoList.emit(event);
  }

  invokeRowActionOption(event: OneGridRowActionEvent<T>) {

    this.onRowOption.emit(event);
  }

  invokeRowActionLanguage(event: OneGridRowActionEvent<T>) {

    this.onRowLanguage.emit(event);
  }

  invokeExpansionChangedClick(event: ExpansionChangedEvent): void {

    this.expansionChanged.emit(event);
  }

  /**
   * Cell Edit Feature
   */
  startEdit(node: OneRowNode<T>, column: OneColumnDef<T>) {

    if (!this.cellEditablePipe.transform(node.cellStates, column, node, this.cellService.editableFn, this.cellService.updatableFn, this.allowedEdit)) return;

    let rowNode: OneRowNode = this.api.getRowNodeById(node.rowId);

    if (rowNode) {

      rowNode.editing[column.field] = true;

      setTimeout(() => {

        const input = document.querySelector<HTMLInputElement>(`[data-cell-id="${getCellField(node.rowIndex, column.field)}"] input`);

        if (input) {

          input.focus();

          const value = input.value;

          if (value && ["text"].includes(input.type)) {

            input.setSelectionRange(value.length, value.length);
          }
        }
      }, 10);
    }
  }

  stopEdit(node: OneRowNode<T>, column: OneColumnDef<T>, event: any) {

    let rowNode: OneRowNode = this.api.getRowNodeById(node.rowId);
    
    if (rowNode) {

      rowNode.data[column.field] = event.target.value;

      rowNode.cellStates = this.cellService.generateCellStates(rowNode, this.allowedEdit);
  
      rowNode.editing[column.field] = false;
    }
  }

  cancelEdit(node: OneRowNode<T>, column: OneColumnDef<T>) {

    let rowNode: OneRowNode = this.api.getRowNodeById(node.rowId);

    if (rowNode) {

      rowNode.editing[column.field] = false;
    }
  }

  /**
   * Unsubscribe All Subscriptions
   */
  ngOnDestroy(): void {

    this.subscriptions.unsubscribe();
  }
}