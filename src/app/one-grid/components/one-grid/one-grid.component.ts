import {AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {OneColumnDef} from '../../core/models/one-column-def-types.model';
import {OneGridApi} from '../../core/instants/one-grid-api.class';
import {OneRowNode} from '../../core/instants/one-row-node.class';
import {OneGridGetRowIdParams, OneGridReadyEvent, OneGridRowActionEvent} from '../../core/models/one-grid-types.model';
import {OneGridEventService} from '../../core/services/one-grid-event.service';
import {OnePaginationParams} from '../../core/models/one-pagination-types.model';
import {OneGridSelectionService} from '../../core/services/one-grid-selection.service';
import {ExpansionChangedEvent, RowSelectionMode, SelectionChangedEvent} from '../../core/models/one-event-types.model';
import {fromEvent, Subscription} from 'rxjs';
import {applyDefaultColumnDef} from '../../helpers/one-column-def.helper';
import {OneGridExpansionService} from '../../core/services/one-grid-expansion.service';
import {OneDetailCellRendererParams} from '../../core/models/one-master-detail.model';
import {OneGridRowService} from '../../core/services/one-grid-row.service';
import {OneGridCellService} from '../../core/services/one-grid-cell.service';
import _ from 'lodash';

@Component({
  selector: 'one-grid',
  templateUrl: './one-grid.component.html',
  styleUrl: './one-grid.component.scss',
  providers: [
    OneGridEventService,
    OneGridSelectionService,
    OneGridExpansionService,
    OneGridRowService,
    OneGridCellService
  ]
})
export class OneGridComponent<T> implements OnInit, AfterViewInit, OnDestroy {

  /**
   * Get General Data from Parent
   */
  @Input() rowNumber: boolean = false;
  @Input() rowNumberSize: 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' = 'small';
  @Input() allowedEdit: boolean = true;
  @Input() submitted: boolean = false;
  @Input() context: any = null;
  @Input() rowData: T[] = [];
  @Input() defaultColumnDef: OneColumnDef<T>;
  @Input() columnDefs: OneColumnDef<T>[] = [];
  @Input() rowSelection: RowSelectionMode = null;
  @Input() getRowId: (params: OneGridGetRowIdParams<T>) => string;

  /**
   * Master Detail Feature
   */
  @Input() gridType: 'master' | 'detail' = 'master';
  @Input() masterDetail: boolean = false;
  @Input() masterNode: OneRowNode = null;
  @Input() detailRowHeight: number = null;
  @Input() detailCellRendererParams: OneDetailCellRendererParams;

  /**
   * Tree Data Feature
   */
  @Input() treeData: boolean = false;
  @Input() treeDataChildrenField: string = null;
  @Input() autoGroupColumnDef: OneColumnDef;
  @Input() groupDefaultExpanded: number = 0;

  /**
   * Bind Row Action Events & Data to Parent
   */
  @Output() onGridReady = new EventEmitter<OneGridReadyEvent<T>>();
  @Output() onRowGotoDetail = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowAddNew = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowInvoice = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowReimbursement = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowView = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowLocation = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowDocument = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowCopy = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowDelete = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowGotoList = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowOption = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() onRowLanguage = new EventEmitter<OneGridRowActionEvent<T>>();
  @Output() selectionChanged = new EventEmitter<SelectionChangedEvent<T>>();
  @Output() expansionChanged = new EventEmitter<ExpansionChangedEvent<T>>();

  /**
   * Bind One Grid Pagination Feature
   */
  @Input() pagination: boolean = false;
  @Input() paginate: OnePaginationParams;
  @Output() goToFirst = new EventEmitter();
  @Output() goToPrevious = new EventEmitter();
  @Output() goToNext = new EventEmitter();
  @Output() goToLast = new EventEmitter();
  @Output() pageSizeChange = new EventEmitter<number>();

  /**
   * One Grid Properties
   */
  protected api: OneGridApi<T>;
  protected cellRenderer: boolean = false;
  protected oneColumnDefs: OneColumnDef<T>[] = [];
  protected bodyScrollLeft: number = 0;
  private subscriptions = new Subscription();

  constructor(
    protected eventService: OneGridEventService,
    protected cellService: OneGridCellService,
    private selectionService: OneGridSelectionService,
    private expansionService: OneGridExpansionService,
    private rowService: OneGridRowService,
    private elementRef: ElementRef
  ) { }

  ngOnInit(): void {

    let rowNumColumnDef: OneColumnDef;

    if (this.context?.componentParent?.getRowId && !this.getRowId) {

      this.getRowId = this.context.componentParent.getRowId;
    }

    this.selectionService.setSelectionMode(this.rowSelection);

    this.rowService.setGetRowIdFn(this.getRowId ?? null);

    this.oneColumnDefs = applyDefaultColumnDef(this.columnDefs, this.defaultColumnDef);

    this.api = new OneGridApi<T>(this.gridType, this.masterDetail, this.treeData, this.eventService, this.selectionService, this.expansionService, this.rowService, this.cellService);

    if (this.rowNumber) {

      const columnWidth: Record<string, number> = {
        xsmall: 48,
        small: 58,
        medium: 68,
        large: 78,
        xlarge: 88
      };

      rowNumColumnDef = {
        field: 'rowNumber',
        headerName: 'Nº',
        maxWidth: columnWidth[this.rowNumberSize] ?? 58,
        minWidth: columnWidth[this.rowNumberSize] ?? 58,
        alignContent: 'right'
      }

      const columnDefs = _.concat(rowNumColumnDef, this.columnDefs);

      this.oneColumnDefs = applyDefaultColumnDef(columnDefs, this.defaultColumnDef);
    }

    if (this.masterDetail) {

      this.treeData = false;

      this.api.setGroupDefaultExpanded(this.groupDefaultExpanded);

      this.api.setGetDetailRowData(this.detailCellRendererParams?.getDetailRowData ?? null);
    }

    if (this.treeData) {

      let columnDefs = _.concat(this.autoGroupColumnDef, this.columnDefs);

      if (this.rowNumber) {

        columnDefs = _.concat(rowNumColumnDef, columnDefs);
      }

      this.oneColumnDefs = applyDefaultColumnDef(columnDefs, this.defaultColumnDef);

      this.api.setTreeDataChildrenField(this.treeDataChildrenField);

      this.api.setGroupDefaultExpanded(this.groupDefaultExpanded);
    }

    this.cellRenderer = this.oneColumnDefs.some(column => column.cellRendererComponent);

    this.cellService.init(this.oneColumnDefs, this.allowedEdit, this.context);
  }

  ngAfterViewInit(): void {

    const headerViewport = this.elementRef.nativeElement.querySelector('.one-grid-header-column');
    const bodyViewport = this.elementRef.nativeElement.querySelector('.one-grid-body-viewport');

    // Listen Scroll Event Changed
    this.subscriptions.add(fromEvent(bodyViewport, 'scroll').subscribe(() => headerViewport.scrollLeft = bodyViewport.scrollLeft));

    // Listen Selection Changed Event
    this.subscriptions.add(this.eventService.addEventListener('selectionChanged', (payload) => {

      this.selectionChanged.emit(payload);
    }));

    this.onGridReady.emit({ api: this.api });
  }

  onBodyScroll(scrollLeft: number) {

    this.bodyScrollLeft = scrollLeft;
  }

  /**
   * Bind Row Action Events to Parent Component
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

  /**
   * Bing Pagination Events to Parent Component
   */
  invokeGoToFirst() {

    this.goToFirst.emit();
  }

  invokeGoToPrevious() {

    this.goToPrevious.emit();
  }

  invokeGoToNext() {

    this.goToNext.emit();
  }

  invokeGoToLast() {

    this.goToLast.emit();
  }

  invokePageSizeChange(pageSize: number) {

    this.pageSizeChange.emit(pageSize);
  }

  invokeExpansionChangedClick(event: ExpansionChangedEvent<T>) {

    this.expansionChanged.emit(event);
  }

  /**
   * Handle Unsubscribe All Event Listenders
   */
  ngOnDestroy(): void {

    this.subscriptions.unsubscribe();

    this.api.destroy();
  }
}
