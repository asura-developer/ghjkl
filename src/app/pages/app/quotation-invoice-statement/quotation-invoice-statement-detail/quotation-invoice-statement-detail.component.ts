import {Component, ViewChild} from '@angular/core';
import {FormControl, FormGroupDirective, Validators} from "@angular/forms";
import {ColDef, GridApi, GridReadyEvent, IRowNode, ValueGetterParams} from "@ag-grid-community/core";
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_DESCRIPTION_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {CellInputTextComponent} from "../../../../components/cell-input-text/cell-input-text.component";
import lodash from "lodash";
import {StatementTypeModalComponent} from "../../statement-type/statement-type-modal/statement-type-modal.component";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {PermissionService} from "../../../../data/services/permission.service";
import {StatementAmountService} from "../../statement-amount/statement-amount.service";
import {ResponseError} from "../../../../core/helpers/response-error";
import {
  ShipmentChargeableModalComponent
} from "../../../sales-marketing/shipment-chargeable/shipment-chargeable-modal/shipment-chargeable-modal.component";
import {QuotationService} from "../../quotation/quotation.service";
import {PrintOptionModalComponent} from "../../shipment/print-option-modal/print-option-modal.component";

@Component({
  selector: 'app-quotation-invoice-statement-detail',
  templateUrl: './quotation-invoice-statement-detail.component.html',
  styleUrl: './quotation-invoice-statement-detail.component.scss'
})
export class QuotationInvoiceStatementDetailComponent {


  @ViewChild('f') f!: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  private gridQuotationInvoiceStatementApi: GridApi<any>;
  operationStatus?: number;
  functionStatus ?: number;
  mainData?: any;


  maxCodeLength = MAX_BILL_NUMBER_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  auth = SharedPreference.getUser();
  systemFunctions = SharedPreference.getSystemFunctions();


  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  copyStatus?: number;
  selected ?: number;

  quotationInvoiceStatementId ?: string;
  statementAmountId ?: string;
  masterQuoteId ?: string;

  rowQuotationInvoiceStatementData: any[] = [];

  public deleteStatementIds: string[] = [];


  onGridStatementReady(params: GridReadyEvent<any>): void {
    this.gridQuotationInvoiceStatementApi = params.api;

    this.gridQuotationInvoiceStatementApi.hideOverlay();
  }

  routeSelectionChanged(event: any): void {
  }

  public defaultColDef: ColDef = {
    minWidth: 80,
    width: 200,
    editable: false,
    sortable: true,
    unSortIcon: false,
    resizable: true,
    suppressHeaderMenuButton: true,
  };

  public columnQuotationInvoiceStatementDefs: ColDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => {
        return (params.node.rowIndex + 1);
      },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: 'Action',
      cellRendererParams: {disabled_action_status: 1, deleted_status: 1},
      sortable: false,
      minWidth:70,
      maxWidth: 70,
    },
    {
      field: 'invoiceStatementType',
      headerName: 'Statement Type',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: 'Statement Type',
        required: true,
        type: 'text',
        status: 2
      },
      width: 150,
      valueGetter: (params: ValueGetterParams) => {
        return params.data?.invoiceStatementType ?? null;
      },
    },
    {
      field: 'chargeableOption',
      headerName: 'Chargeable Option',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: 'Chargeable Option',
        required: true,
        type: 'text',
        status: 2
      },
      width: 140,
      valueGetter: (params: ValueGetterParams) => params.data?.chargeableOption ?? null,
    },
    {
      field: 'invoiceStatementTitle',
      headerName: 'Statement Title',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: 'Statement Title',
        required: true,
        type: 'text',
      },
      width: 300,
      valueGetter: (params: ValueGetterParams) => params.data?.invoiceStatementTitle ?? null,
    },
    {
      field: 'taxRate',
      headerName: 'Tax Rate',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: '0.00',
        required: true,
      },
      minWidth: 120,
      valueGetter: (params: ValueGetterParams) => params.data?.taxRate ?? null,
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: '0',
        required: true,
        validationType: 'number'
      },
      minWidth: 50,
      maxWidth: 50,
      valueGetter: (params: ValueGetterParams) => params.data?.quantity ?? null,
    },
    {
      field: 'amount',
      headerName: 'Amount',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: '0.00',
        required: true,
        status: 3,
        currency_status: 1,
      },
      width: 120,
      valueGetter: (params: ValueGetterParams) => params.data?.amount ?? null,
    },
    {
      field: 'totalAmount',
      headerName: 'Total Amount',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: {
        maxLength: this.maxCodeLength,
        placeholder: '0.00',
        required: true,
        status: 3,
        currency_status: 1,
        disabled: true,
      },
      width: 150,
      valueGetter: (params: ValueGetterParams) => params.data?.totalAmount ?? null,
    },

  ]

  addStatementAmountAction(): void {

    if (!this.mainData.data.quotationData?.currency) {
      this.toastr.error("Please select a currency first !!!");
      return;
    }

    let statement = {
      referenceId: this.generateReferenceId(),
      quotationInvoiceStatementId: null,
      masterQuoteId: null,
      invoiceStatementType: null,
      invoiceStatementTypeId: null,
      invoiceStatementTitle: null,
      chargeableOption: null,
      chargeableOptionId: null,
      currency: this.mainData.data.quotationData?.currency ?? null,
      amount: null,
      quantity: 1,
      taxRate: null,
      totalAmount: null,
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,
    }

    this.rowQuotationInvoiceStatementData = this.rowQuotationInvoiceStatementData && this.rowQuotationInvoiceStatementData.length > 0 ? lodash.concat(this.rowQuotationInvoiceStatementData, [statement]) : [statement];

    if (this.gridQuotationInvoiceStatementApi) {
      this.gridQuotationInvoiceStatementApi.applyTransaction({add: [statement]});
      this.gridQuotationInvoiceStatementApi.refreshCells({force: true});
    }

  }

  rowActionDeleted(row: any) {
    const referenceId = row?.data?.referenceId;
    const referenceStatus = row?.data?.referenceStatus;

    if (!referenceId || referenceStatus === null) return;

    if (referenceStatus === 3) {

      const statementIndex = this.rowQuotationInvoiceStatementData.findIndex(x => x.referenceId === referenceId);

      if (statementIndex !== -1) {
        const statement = this.rowQuotationInvoiceStatementData[statementIndex];

        if (statement.statementAmountId) {
          this.deleteStatementIds ||= [];
          this.deleteStatementIds.push(statement.statementAmountId);
        }

        this.rowQuotationInvoiceStatementData.splice(statementIndex, 1);

        if (this.gridQuotationInvoiceStatementApi) {
          this.gridQuotationInvoiceStatementApi.applyTransaction({remove: [row.data]});
          this.gridQuotationInvoiceStatementApi.refreshCells({force: true});
        }
      }

    } else {
      this.toastr.error('This row cannot be deleted.', 'Operation');
    }
  }

  rowCellInputTextAction(row: any): void {
    const {control, value, data} = row;
    const field = this.removeCellAndLastIndex(control) ?? null;
    const referenceId = data?.referenceId ?? null;

    const statement = this.rowQuotationInvoiceStatementData.find(item => item.referenceId === referenceId);

    if (statement) {
      if (field === 'invoiceStatementType') {
        const modalRef = this.modalService.open(StatementTypeModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        modalRef.result.then((result) => {
          const selectedInvoiceStatementType = result?.invoiceStatementType ?? null;
          if (selectedInvoiceStatementType) {
            const targetRow = this.rowQuotationInvoiceStatementData.find(row => row.referenceId === referenceId);
            if (targetRow) {

              targetRow[field] = selectedInvoiceStatementType.invoiceStatementTypeTitle;
              targetRow.invoiceStatementTypeId = selectedInvoiceStatementType.invoiceStatementTypeId;
              targetRow.invoiceStatementTitle = selectedInvoiceStatementType.invoiceStatementTypeTitle;

              this.gridQuotationInvoiceStatementApi?.applyTransaction({update: [targetRow]}); // Update the grid
              this.gridQuotationInvoiceStatementApi?.refreshCells({force: true}); // Refresh the grid cells
            }
          }
        });

      } else if (field === 'chargeableOption') {
        const modalRef = this.modalService.open(ShipmentChargeableModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });
        modalRef.result.then((result) => {
          const selectedChargeableOption = result?.shipmentChargeables ?? null;
          if (selectedChargeableOption) {
            const targetRow = this.rowQuotationInvoiceStatementData.find(row => row.referenceId === referenceId);
            if (targetRow) {

              targetRow[field] = selectedChargeableOption.chargeableOptionTitle;
              targetRow.chargeableOptionId = selectedChargeableOption.chargeableOptionId;

              this.gridQuotationInvoiceStatementApi?.applyTransaction({update: [targetRow]}); // Update the grid
              this.gridQuotationInvoiceStatementApi?.refreshCells({force: true}); // Refresh the grid cells
            }
          }
        });
      }
    }

  }

  rowTextChanged(row: any): void {

    if(this.masterQuoteId) return;

    const {control, data, value} = row;

    const {referenceId, referenceStatus} = data
    const field = this.removeCellAndLastIndex(control);

    if (!referenceId || referenceStatus === null) return;

    if(field === 'amount' || field === 'taxRate' || field === 'quantity') {
      const targetRow = this.rowQuotationInvoiceStatementData.find(row => row.referenceId === referenceId);
      if (targetRow) {
        targetRow[field] = value;
        this.updateStatementAmountData();
      }

    }

    if (referenceStatus === 3) {

      const statement = this.rowQuotationInvoiceStatementData.find(item => item.referenceId === referenceId);
      if (statement) {
        statement[field] = value;
      }
    }

  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) {
      this.operationStatus = 1;


      this.allowedEdit = true;

      this.notAllowEdit = true;
    }
  }

  public context: any;

  constructor(
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private quotationService: QuotationService
  ) {

    this.mainData = this;
    this.context = {componentParent: this};
  }


  getQuotationInvoiceStatementAmountData() {
    return this.rowQuotationInvoiceStatementData?.map((statement: any) => ({
      invoiceStatementTypeId: statement?.invoiceStatementTypeId ?? null,
      chargeableOptionId: statement?.chargeableOptionId ?? null,
      invoiceStatementTitle: statement?.invoiceStatementTitle ?? null,
      amount: parseFloat(statement?.amount) || 0,
      quantity: parseFloat(statement?.quantity) || 1,
      taxRate: parseFloat(statement?.taxRate) || 0,
      totalAmount : parseFloat(statement?.totalAmount) || 0,
    }))
  }

  params(){
    return {
      masterQuoteId: this.mainData.data.quotationData.masterQuoteId ?? null,
      quotationInvoiceStatements: this.getQuotationInvoiceStatementAmountData(),
    }
  }


  navItemIndexChanged(event: any) {
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWQTT"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotationInvoiceStatement());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVQTT"])) return;

    this.onSubmit();
  }

  onSubmit(): void {
    this.submitted = true;

    this.refreshFormControls();

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.quotationService.invoiceStatement(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.masterQuoteId = res.payload.masterQuoteId;

              this.rowQuotationInvoiceStatementData.forEach(statement => {
                statement.selected = 0;
                statement.allowedEdit = false;
              })

              this.gridQuotationInvoiceStatementApi.applyTransaction({update: this.rowQuotationInvoiceStatementData});

              this.saved = true;

              this.spinner.hide();

            } else {
              this.spinner.hide();
              this.toastr.error(res.error.message, 'Operation');
            }

          },
          error: (err: ResponseError) => {

            this.toastr.error(err.message, 'Operation');
            this.saveSubmitted = false;
            this.spinner.hide();
          }
        }
      )


    }
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLQTT"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

    }
  }



  refreshFormControls(){
    this.removeFormControls();

    if((this.rowQuotationInvoiceStatementData || []).length > 0){

      this.createFormControls();

      if (this.gridQuotationInvoiceStatementApi) {
        this.gridQuotationInvoiceStatementApi.forEachNode((rowNode: IRowNode) => {
          rowNode.data.submitted = this.submitted;
          rowNode.data.allowedEdit = this.allowedEdit;
          rowNode.data.notAllowEdit = this.notAllowEdit;
        });

        this.gridQuotationInvoiceStatementApi.refreshCells({force: true});
      }

    }

  }

  createFormControls() {
    this.removeFormControls();

    const columnSections = this.gridQuotationInvoiceStatementApi.getColumns();
    const fieldSet = new Set(columnSections.map(col => col.getColDef().field));

    this.gridQuotationInvoiceStatementApi.forEachNode((rowNode: IRowNode) => {
      // Container-level controls
      ['invoiceStatementType',
        'invoiceStatementTitle',
        'chargeableOption',
        'quantity',
        'amount','taxRate'].forEach(field => {
        if (fieldSet.has(field)) {
          const key = `cell${field}${rowNode.rowIndex}`;
          const value = rowNode.data[field] ?? null;
          this.f.form.addControl(key, new FormControl(value, Validators.required));
        }
      });
    });
  }

  removeFormControls() {
    Object.keys(this.f.form.controls).forEach(key => {

      if (key.length > 4 && (key.substring(0, 4) == 'cell')) {

        this.f.form.removeControl(key);
      }
    });
  }

  generateReferenceId(): string {

    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }


  updateStatementAmountData(): void {
    if (!this.rowQuotationInvoiceStatementData) return;

    this.rowQuotationInvoiceStatementData.forEach(row => {
      const amount = parseFloat(row.amount) || 0;
      const taxRate = parseFloat(row.taxRate) || 0;
      const quantity = parseFloat(row.quantity) || 1;
      row.totalAmount = parseFloat((amount * quantity * (1 + taxRate / 100)).toFixed(2));
    });

    if (this.gridQuotationInvoiceStatementApi) {
      this.gridQuotationInvoiceStatementApi.refreshCells({force: true, columns: ['totalAmount']});
    }

  }


}
