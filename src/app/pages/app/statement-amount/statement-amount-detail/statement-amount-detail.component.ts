import {AfterViewInit, ChangeDetectorRef, Component, ElementRef, NgZone, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_DESCRIPTION_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {PermissionService} from "../../../../data/services/permission.service";
import lodash from "lodash";
import {StatementTypeModalComponent} from "../../statement-type/statement-type-modal/statement-type-modal.component";
import {ResponseError} from "../../../../core/helpers/response-error";
import {ShipmentService} from "../../shipment/shipment.service";
import {QuotationService} from "../../quotation/quotation.service";
import {QuotationSelection} from "../../../../data/models/quotation.model";
import {
  ReimbursementStatementTypeModalComponent
} from "../../reimbursement-statement-type/reimbursement-statement-type-modal/reimbursement-statement-type-modal.component";
import {
  ShipmentChargeableModalComponent
} from "../../../sales-marketing/shipment-chargeable/shipment-chargeable-modal/shipment-chargeable-modal.component";
import {OneColumnDef, OneGridApi, OneGridReadyEvent, ValidationRules} from "../../../../one-grid";

@Component({
  selector: 'app-statement-amount-detail',
  templateUrl: './statement-amount-detail.component.html',
  styleUrl: './statement-amount-detail.component.scss'
})
export class StatementAmountDetailComponent implements AfterViewInit {

  @ViewChild('quotationInput') quotationInput!: ElementRef<HTMLInputElement>;

  @ViewChild('f') f!: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  private gridStatementApi: OneGridApi<any>;
  private gridReimbursementApi: OneGridApi<any>;
  operationStatus?: number;
  functionStatus ?: number;
  mainData?: any;

  quotation?: QuotationSelection;
  masterQuoteId?: string;
  masterQuoteNumber?: string;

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

  statementAmountId ?: string;
  shipmentId ?: string;

  rowStatementData: any[] = [];

  rowReimbursementData: any[] = [];

  public deleteStatementIds: string[] = [];


  ngAfterViewInit() {
    if (!this.mainData.data.shipmentData?.quotation?.masterQuoteId) {
      setTimeout(() => {
        this.focusQuotationInput();
        this.ngZone.run(() => this.cdr.detectChanges());
      }, 0);
    }
  }

  focusQuotationInput() {
    if (this.quotationInput && this.quotationInput.nativeElement) {
      this.quotationInput.nativeElement.focus();
    }
  }


  onGridStatementReady(params: OneGridReadyEvent<any>): void {
    this.gridStatementApi = params.api;

  }

  onGridReimbursementReady(params: OneGridReadyEvent<any>): void {
    this.gridReimbursementApi = params.api;

  }

  protected defaultColumnDef: OneColumnDef = {
    minWidth: 100,
    maxWidth: 100,
    filterable: false,
    sortable: false,
    editable: false,
    updatable: true,
    disable: false,
    suppressHeaderMenuButton: true,
  };

  public columnStatementAmountDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 70,
      maxWidth: 70,
      cellRendererParams: {deleteButtonStatus: 1},
    },
    {
      field: 'invoiceStatementType',
      headerName: 'Statement Type',
      updatable: false,
      editable: false,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Statement Type',
        optionButtonStatus:1
      },
      minWidth:250,
      maxWidth:250,
      valueGetter: (params) => {
        if(!params.data.invoiceStatementType){
          return 'Please select a statement type'
        }else{
          return params.data.invoiceStatementType;
        }
      }
    },
    {
      field: 'chargeableOption',
      headerName: 'Chargeable Option',
      updatable: false,
      editable: false,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Chargeable Option',
        optionButtonStatus: 1
      },
      minWidth:250,
      maxWidth:250,
      valueGetter: (params) => {
        if(!params.data.chargeableOption){
          return 'Please select a chargeable option'
        }else{
          return params.data.chargeableOption;
        }
      }
    },
    {
      field: 'statementTitle',
      headerName: 'Statement Title',
      maxWidth: 120,
      minWidth: 120,
      editable: (params) => !(params.data && params.data.invoiceStatementTypeId),
      validationRules: ValidationRules['title'],
      cellRendererParams: {inputType: 'text', placeholder: 'Statement Title'}
    },
    {
      field: 'vatRate',
      headerName: 'VAT (%)',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['code'],
      cellRendererParams: {inputType: 'number', placeholder: '0.00'}
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['code'],
      cellRendererParams: {inputType: 'number', placeholder: '0.00'}
    },
    {
      field: 'amount',
      headerName: 'Amount',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['code'],
      cellRendererParams: {inputType: 'number', placeholder: '0.00'}
    },
    {
      field: 'totalAmount',
      headerName: 'Total Amount',
      maxWidth: 120,
      minWidth: 120,
      editable: false,
      updatable: true,
      // validationRules: ValidationRules['code'],
      // cellRendererParams: {inputType: 'number', placeholder: '0.00'},
      valueGetter: (params) => {
        const quantity = parseFloat(params.data.quantity) || 0;
        const amount = parseFloat(params.data.amount) || 0;
        return parseFloat((quantity * amount).toFixed(2));
      }
    },
    {
      field: 'grandTotal',
      headerName: 'Grand Total',
      maxWidth: 120,
      minWidth: 120,
      editable: false,
      updatable:true,
      valueGetter: (params) => {
        const quantity = parseFloat(params.data.quantity) || 0;
        const amount = parseFloat(params.data.amount) || 0;
        const vatRate = parseFloat(params.data.vatRate) || 0;
        const totalAmount = quantity * amount;
        const vatAmount = (totalAmount * vatRate) / 100;
        return parseFloat((totalAmount + vatAmount).toFixed(2));
      }
    },

  ]

  public columnReimburseAmountDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 70,
      maxWidth: 70,
      cellRendererParams: {deleteButtonStatus: 1},
    },
    {
      field: 'reimbursementStatementType',
      headerName: 'Statement Type',
      updatable: false,
      editable: false,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Statement Type',
        optionButtonStatus:1

      },
      minWidth:250,
      maxWidth:250,
      valueGetter: (params) => {
        if(!params.data.reimbursementStatementType){
          return 'Please select a statement type'
        }else{
          return params.data.reimbursementStatementType;
        }
      }
    },
    {
      field: 'chargeableOption',
      headerName: 'Chargeable Option',
      updatable: false,
      editable: false,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Chargeable Option',
        optionButtonStatus: 1

      },
      minWidth:150,
      maxWidth:150,
      valueGetter: (params) => {
        if(!params.data.chargeableOption){
          return 'Please select a chargeable option'
        }else{
          return params.data.chargeableOption;
        }
      }
    },
    {
      field: 'statementTitle',
      headerName: 'Statement Title',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['title'],
      cellRendererParams: {inputType: 'text', placeholder: 'Statement Title'}
    },
    {
      field: 'vatRate',
      headerName: 'VAT (%)',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['code'],
      cellRendererParams: {inputType: 'number', placeholder: '0.00'}
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['code'],
      cellRendererParams: {inputType: 'number', placeholder: '0.00'}
    },
    {
      field: 'amount',
      headerName: 'Amount',
      maxWidth: 120,
      minWidth: 120,
      editable: true,
      validationRules: ValidationRules['code'],
      cellRendererParams: {inputType: 'number', placeholder: '0.00'}
    },
    {
      field: 'totalAmount',
      headerName: 'Total Amount',
      maxWidth: 120,
      minWidth: 120,
      editable: false,
      updatable: true,
      // validationRules: ValidationRules['code'],
      // cellRendererParams: {inputType: 'number', placeholder: '0.00'},
      valueGetter: (params) => {
        const quantity = parseFloat(params.data.quantity) || 0;
        const amount = parseFloat(params.data.amount) || 0;
        return parseFloat((quantity * amount).toFixed(2));
      }
    },
    {
      field: 'grandTotal',
      headerName: 'Grand Total',
      maxWidth: 120,
      minWidth: 120,
      editable: false,
      updatable:true,
      valueGetter: (params) => {
        const quantity = parseFloat(params.data.quantity) || 0;
        const amount = parseFloat(params.data.amount) || 0;
        const vatRate = parseFloat(params.data.vatRate) || 0;
        const totalAmount = quantity * amount;
        const vatAmount = (totalAmount * vatRate) / 100;
        return parseFloat((totalAmount + vatAmount).toFixed(2));
      }
    },

  ]

  addStatementAmountAction(): void {

    if (!this.mainData.data.shipmentData?.freightCurrency) {
      this.toastr.error("Please select a currency first !!!");
      return;
    }

    let statement = {
      referenceId: this.generateReferenceId(),
      masterQuoteId: null,
      quotationInvoiceStatementId: null,
      invoiceStatementType: null,
      invoiceStatementTypeId: null,
      statementTitle: null,
      chargeableOption: null,
      chargeableOptionId: null,
      currency: this.mainData.data.shipmentData?.freightCurrency ?? null,
      amount: null,
      quantity: null,
      vatRate: null,
      totalAmount: 0,
      grandTotal: 0,
    }
    this.rowStatementData = this.rowStatementData && this.rowStatementData.length > 0 ? lodash.concat(this.rowStatementData, [statement]) : [statement];

  }

  addReimbursementAmountAction(): void {

    if (!this.mainData.data.shipmentData?.freightCurrency) {
      this.toastr.error("Please select a currency first !!!");
      return;
    }

    let reimbursement = {
      referenceId: this.generateReferenceId(),
      masterQuoteId: null,
      quotationReimbursementStatementId: null,
      reimbursementStatementType: null,
      reimbursementStatementTypeId: null,
      statementTitle: null,
      chargeableOption: null,
      chargeableOptionId: null,
      currency: this.mainData.data.shipmentData?.freightCurrency ?? null,
      amount: null,
      quantity: null,
      vatRate: null,
      totalAmount: null,
      grandTotal: null,
    }

    this.rowReimbursementData = this.rowReimbursementData && this.rowReimbursementData.length > 0 ? lodash.concat(this.rowReimbursementData, [reimbursement]) : [reimbursement];

  }

  rowActionDeleted(row: any) {
    const referenceId = row?.data?.referenceId;

    if (!referenceId) return;
    const statementIndex = this.rowStatementData.findIndex(x => x.referenceId === referenceId);

    const reimbursementIndex = this.rowReimbursementData.findIndex(x => x.referenceId === referenceId);

    if (statementIndex !== -1) {
      const statement = this.rowStatementData[statementIndex];
      if (statement.statementAmountId) {
        this.deleteStatementIds ||= [];
        this.deleteStatementIds.push(statement.statementAmountId);
      }
      this.rowStatementData.splice(statementIndex, 1);

      this.rowStatementData = [...this.rowStatementData];

      this.gridStatementApi.setRowData(this.rowStatementData);

    } else if (reimbursementIndex !== -1) {
      const reimbursement = this.rowReimbursementData[reimbursementIndex];

      if (reimbursement.reimbursementStatementId) {
        this.deleteStatementIds ||= [];
        this.deleteStatementIds.push(reimbursement.reimbursementStatementId);
      }

      this.rowReimbursementData.splice(reimbursementIndex, 1);

      this.rowReimbursementData = [...this.rowReimbursementData];
      this.gridReimbursementApi.setRowData(this.rowReimbursementData);

    }

  }

  modalSelectionChangeAction(event: any): void {

    const fieldData = event.data

    const {field} = event.column
    const {referenceId} = fieldData

    switch (field) {
      case 'invoiceStatementType':
        const modalRef = this.modalService.open(StatementTypeModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        modalRef.result.then((result) => {
          const selectedInvoiceStatementType = result?.invoiceStatementType ?? null;
          if (selectedInvoiceStatementType) {
            event.node.data[event.column.field] = selectedInvoiceStatementType.invoiceStatementTypeTitle;
            fieldData['invoiceStatementTypeId'] = selectedInvoiceStatementType.invoiceStatementTypeId;
            fieldData['statementTitle'] = selectedInvoiceStatementType.invoiceStatementTypeTitle;

            if(this.gridStatementApi){
              this.gridStatementApi.updateRowData(this.rowStatementData)
            }

          }
        });
        break;
      case 'reimbursementStatementType':
        const reimbursementStatementTypeModal = this.modalService.open(ReimbursementStatementTypeModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        reimbursementStatementTypeModal.result.then((result) => {
          const selectedReimbursementStatementType = result?.reimbursementStatementType ?? null;
          if (selectedReimbursementStatementType) {
            event.node.data[event.column.field] = selectedReimbursementStatementType.reimbursementStatementTypeTitle;
            fieldData['reimbursementStatementTypeId'] = selectedReimbursementStatementType.reimbursementStatementTypeId;
            fieldData['statementTitle'] = selectedReimbursementStatementType.reimbursementStatementTypeTitle;
            if(this.gridReimbursementApi){
              this.gridReimbursementApi.updateRowData(this.rowReimbursementData)
            }
          }
        });

        break;
      case 'chargeableOption':
        const chargeableOptionModal = this.modalService.open(ShipmentChargeableModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        chargeableOptionModal.result.then((result) => {
          const selectedChargeableOption = result?.shipmentChargeables ?? null;
          if (selectedChargeableOption) {
            const statementIndex = this.rowStatementData.findIndex(item => item.referenceId === referenceId);
            const reimbursementIndex = this.rowReimbursementData.findIndex(item => item.referenceId === referenceId);

            const getQuantity = (code: string) => {
              const containers = this.mainData?.data?.shipmentData?.shipmentContainers ?? [];
              if (!containers.length) return null;
              switch (code) {
                case 'CNT':
                  return containers.length;
                case 'CBM':
                  return parseFloat(containers.reduce((acc: number, c: any) => acc + (c.totalCbm ?? 0), 0).toFixed(3));
                case 'KGS':
                  return parseFloat(containers.reduce((acc: number, c: any) => acc + (c.totalWeight ?? 0), 0).toFixed(3));
                case 'UNT':
                case 'PCS':
                  return parseFloat(containers.reduce((acc: number, c: any) => acc + (c.totalPieceAmount ?? 0), 0).toFixed(3));
                case 'PKG':
                  return parseFloat(containers.reduce((acc: number, c: any) => acc + (c.totalPackageAmount ?? 0), 0).toFixed(3));
                case 'SHT':
                  return 1;
                default:
                  return null;
              }

            };

            if (statementIndex !== -1) {
              const updatedStatement = this.rowStatementData[statementIndex];
              updatedStatement.chargeableOption = selectedChargeableOption.chargeableOptionTitle;
              updatedStatement.chargeableOptionId = selectedChargeableOption.chargeableOptionId;
              const qty = getQuantity(selectedChargeableOption?.chargeableOptionCode);
              if (qty !== null) updatedStatement.quantity = qty;
              if(this.gridStatementApi){
                this.gridStatementApi.updateRowData(this.rowStatementData)
              }
            } else if (reimbursementIndex !== -1) {
              const updatedReimbursement = this.rowReimbursementData[reimbursementIndex];
              updatedReimbursement.chargeableOption = selectedChargeableOption.chargeableOptionTitle;
              updatedReimbursement.chargeableOptionId = selectedChargeableOption.chargeableOptionId;
              const qty = getQuantity(selectedChargeableOption?.chargeableOptionCode);
              if (qty !== null) updatedReimbursement.quantity = qty;
              if(this.gridReimbursementApi){
                this.gridReimbursementApi.updateRowData(this.rowReimbursementData)
              }
            }
          }
        });

        break;
      default:
        break;
    }


  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) {
      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;

      if (this.mainData.data.shipmentData?.quotation?.masterQuoteId) {
        this.quotation = this.mainData.data.shipmentData?.quotation;
      }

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
    private shipmentService: ShipmentService,
    private quotationService: QuotationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {

    this.mainData = this;
    this.context = {componentParent: this};
  }

  getStatementAmountData() {
    return this.rowStatementData.map((statement: any) => ({
      masterQuoteId: statement?.masterQuoteId ?? null,
      invoiceStatementTypeId: statement.invoiceStatementTypeId ?? null,
      invoiceStatementTitle: statement.statementTitle ?? null,
      chargeableOptionId: statement.chargeableOptionId ?? null,
      companyPaymentMethodId: this.mainData.data.shipmentData?.companyPaymentMethod?.companyPaymentMethodId ?? null,
      vatRate: parseFloat(statement.vatRate) || 0,
      quantity: parseFloat(statement.quantity) || 0,
      amount: parseFloat(statement.amount) || 0
    }))
  }

  getReimbursementAmountData() {
    return this.rowReimbursementData.map((reimbursement: any) => ({
      masterQuoteId: reimbursement?.masterQuoteId ?? null,
      reimbursementStatementTypeId: reimbursement.reimbursementStatementTypeId ?? null,
      reimbursementStatementTitle: reimbursement.statementTitle ?? null,
      chargeableOptionId: reimbursement.chargeableOptionId ?? null,
      companyPaymentMethodId: this.mainData.data.shipmentData?.companyPaymentMethod?.companyPaymentMethodId ?? null,
      vatRate: parseFloat(reimbursement.vatRate) || 0,
      quantity: parseFloat(reimbursement.quantity) || 0,
      amount: parseFloat(reimbursement.amount) || 0
    }))
  }

  params() {
    return {
      shipmentId: this.mainData.data.shipmentData.shipmentId ?? null,
      masterQuoteId: this.quotation?.masterQuoteId ?? this.masterQuoteId,
      shipmentInvoiceStatements: this.getStatementAmountData(),
      shipmentReimbursementStatements: this.getReimbursementAmountData(),
    }
  }


  navItemIndexChanged(event: any) {
  }

  onQuotationNumberEnter() {
    this.loadStatementAmount(this.mainData.data.shipmentData?.shipmentId, this.masterQuoteNumber);
  }


  loadStatementAmount(shipmentId: string, masterQuoteNumber: string) {

    this.spinner.show();

    this.quotationService.statementAmountList({
      shipmentId: shipmentId ?? null,
      masterQuotationNumber: masterQuoteNumber ?? null,
    }).subscribe({

      next: (res: any) => {

        this.passData(res);


        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  passData(res: any) {

    this.quotation = res?.quotation ?? null;

    this.rowStatementData = res.shipmentInvoiceStatements.map((statement: any) => ({

      masterQuoteId: statement.masterQuoteId ?? null,
      invoiceStatementType: statement.invoiceStatementType?.invoiceStatementTypeTitle ?? null,
      invoiceStatementTypeId: statement?.invoiceStatementType?.invoiceStatementTypeId ?? null,
      statementTitle: statement.invoiceStatementType?.invoiceStatementTypeTitle ?? null,
      chargeableOption: statement?.chargeableOption?.chargeableOptionTitle ?? null,
      chargeableOptionId: statement?.chargeableOption?.chargeableOptionId ?? null,
      currency: this.mainData.data.shipmentData?.freightCurrency ?? null,
      amount: statement.amount ?? null,
      quantity: statement.quantity ?? 0,
      vatRate: statement.vatRate ?? null,
      totalAmount: statement.totalAmount ?? null,
      grandTotal: statement.grandTotalAmount ?? null,
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceId: statement.referenceId ?? this.generateReferenceId(),
      referenceStatus: statement.referenceStatus ?? 3,
    }));

    this.rowReimbursementData = res.shipmentReimburseStatements.map((reimbursement: any) => ({
      masterQuoteId: reimbursement.masterQuoteId ?? null,
      reimbursementStatementType: reimbursement.reimbursementStatementType?.reimbursementStatementTypeTitle ?? null,
      reimbursementStatementTypeId: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeId ?? null,
      statementTitle: reimbursement.reimbursementStatementType?.reimbursementStatementTypeTitle ?? null,
      chargeableOption: reimbursement?.chargeableOption?.chargeableOptionTitle ?? null,
      chargeableOptionId: reimbursement?.chargeableOption?.chargeableOptionId ?? null,
      currency: this.mainData.data.shipmentData?.freightCurrency ?? null,
      amount: reimbursement.amount ?? null,
      quantity: reimbursement.quantity ?? 0,
      vatRate: reimbursement.vatRate ?? null,
      totalAmount: reimbursement.totalAmount ?? null,
      grandTotal: reimbursement.grandTotalAmount ?? null,
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceId: reimbursement.referenceId ?? this.generateReferenceId(),
      referenceStatus: reimbursement.referenceStatus ?? 3
    }))


  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCHP"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipment());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCHP"])) return;

    this.onSubmit();
  }

  onSubmit(): void {
    this.submitted = true;


    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.shipmentService.statementAmountCreate(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.shipmentId = res.payload.shipmentId;

              this.rowReimbursementData.forEach(reimbursement => {
                reimbursement.selected = 0;
                reimbursement.allowedEdit = false;
              })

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

    if (!this.permission.canPerformAction(["UNLCHP"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

    }


  }

  generateReferenceId(): string {

    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }

  protected readonly maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;


}
