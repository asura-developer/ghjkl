import {Component, ViewChild} from '@angular/core';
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
import {ShipmentCheckpointService} from "../../shipment-checkpoint/shipment-checkpoint.service";
import {ResponseError} from "../../../../core/helpers/response-error";
import {ExpansionChangedEvent, OneColumnDef, OneGridApi, OneGridReadyEvent} from "../../../../one-grid";
import {
  OneDetailCellRendererParams,
  OneGetDetailRowDataParams
} from "../../../../one-grid/core/models/one-master-detail.model";
import {v4 as uuidv4} from 'uuid';
import _ from "lodash";
import lodash from "lodash";

@Component({
  selector: 'app-advance-clearance',
  templateUrl: './advance-clearance.component.html',
  styleUrl: './advance-clearance.component.scss'
})
export class AdvanceClearanceComponent {

  @ViewChild('f') f!: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number ;
  functionStatus ?: number ;
  mainData?: any;
  private gridApi!: OneGridApi;
  private refundGridApi!: OneGridApi;
  protected groupDefaultExpanded: number = 0;


  detailRowHeight: number = 500;


  maxPhoneLength = MAX_BILL_NUMBER_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  auth = SharedPreference.getUser();
  systemFunctions = SharedPreference.getSystemFunctions();


  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  copyStatus?: number;

  cash_advance_voucher_id?: string;
  shipmentId ?: string;
  includeShipmentMethodIds?: string[] = [];

  cav_number?: string;
  advance_title?: string;
  amount ?: number;

  protected rowData: any[] = [];

  protected rowRefundData: any[] = [];

  eta?: string;
  etd?: string;

  ngOnInit(): void {



    if (this.mainData && this.mainData.data ) {
      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;

      this.passData(this.mainData.data.shipmentData);

      if(this.mainData.data.shipmentData && this.mainData.data.shipmentData.shipmentId) {
        this.shipmentId = this.mainData.data.shipmentData.shipmentId;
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
    private shipmentCheckpointService: ShipmentCheckpointService,
  ) {

    this.mainData = this;
    this.context = {componentParent: this};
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

  protected columnDefs: OneColumnDef[] = [
    {
      field: 'section_title',
      headerName: 'Section Title',
      maxWidth: 250,
      minWidth: 250,
      editable: true,
      cellRenderer: 'oneGroupCellRenderer',
      cellRendererParams: {deleteButtonStatus: 1, addNewButtonStatus: 1}
    },
    {
      headerName: "Total Amount",
      field: "total_amount",
      editable: false,
      maxWidth: 200,
      minWidth: 200,
      valueGetter: (params: any) => params.data.items?.reduce((acc, item) => acc + item.total_amount, 0),
    },
  ]

  detailColumnDefs: OneColumnDef[] = [
    {
      headerName: "#",
      field: "action",
      maxWidth: 50,
      minWidth: 50,
      cellRendererParams: {deleteButtonStatus: 1}
    },
    {
      headerName: "Item Charge Title",
      field: "item_charge_title",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: 'Item Charge Title'},
    },
    {
      headerName: "Amount",
      field: "amount",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: 'Amount'},
    },
    {
      headerName: "Quantity",
      field: "quantity",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: 'Quantity'},
    },
    {
      headerName: "Total Amount",
      field: "total_amount",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: 'Total Amount'},
    },

  ]

  detailCellRendererParams: OneDetailCellRendererParams = {
    detailGridOptions: {
      defaultColumnDef: this.defaultColumnDef,
      columnDefs: this.detailColumnDefs
    },
    getDetailRowData: (params: OneGetDetailRowDataParams) => {

      params.successCallback(params.data.items || []);
    }
  }

  protected RefundColumnDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: { deleteButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'refund_title',
      headerName: 'Refund Title',
      maxWidth: 220,
      minWidth: 220,
      editable: true,
      cellRendererParams: { inputType: 'text', placeholder: ' Refund Title ' }
    },
    {
      field: "clearance_amount",
      headerName: "Clearance Amount",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
    },
    {
      field: "total_expense",
      headerName: "Total Expense",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
    },
    {
      field: "refund_amount",
      headerName: "Refund Amount",
      maxWidth: 200,
      minWidth: 200,
      valueGetter: (params: any) => {
        const clearance = (params.data.items || []).reduce((acc: number, item: any) => acc + (Number(item.total_amount) || 0), 0);
        const totalExpense = Number(params.data.total_expense) || 0;
        return clearance - totalExpense;
      },
    },
  ]

  navItemIndexChanged(event: any) {
  }

  addRefundAction() {
    let newRefund = {
      referenceId: uuidv4(),
      refund_title: '',
      clearance_amount: 0,
      total_expense: 0,
      refund_amount: 0,
    }

    this.rowRefundData = this.rowRefundData && this.rowRefundData.length > 0 ? lodash.concat(this.rowRefundData, [newRefund]) : [newRefund];
  }

  passData(res: any) {

    this.advance_title = res.advance_title;
    this.cav_number = res.cav_number;
    this.amount = res.amount;

    this.rowData = res?.clearance_sections?.map(section => ({
      section_title: section.section_title,
      items: section.items?.map(item => ({
        item_charge_title: item.item_charge_title,
        amount: item.amount,
        quantity: item.quantity,
        total_amount: item.total_amount,
      })) || [],
    }));
  }

  onGridReady(params: OneGridReadyEvent) {

    this.gridApi = params.api;
  }

  onRefundGridReady(params: OneGridReadyEvent) {

    this.refundGridApi = params.api;
  }

  onExpansionChanged(event: ExpansionChangedEvent) {

    const {rowId = '', expanded = true} = event.node;

    this.gridApi.setExpandedById(rowId, !expanded);
  }


  params() {
    return {
      shipmentId: this.shipmentId,
    };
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

    if (!this.validateAllFormControls()) {
      this.toastr.error('Please correct value in the form.', 'Validation Error');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.shipmentCheckpointService.storeData(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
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
      // this.updateCustomerAddressesGrid();
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      // this.passData(this.shipmentData);
    }

    // this.updatedAllRender();

  }

  validateAllFormControls(): boolean {
    if (!this.f || !this.f.form) {
      console.error('value is not initialized in the field.');
      return false;
    }

    let isValid = true;

    // Validate form controls
    Object.keys(this.f.form.controls).forEach(controlName => {
      const control = this.f.form.get(controlName);
      if (control) {
        control.markAsTouched();
        control.updateValueAndValidity();
        if (control.invalid) {
          isValid = false;
        }
      }
    });


    return isValid;
  }

  onDeleteAction(event: any) {
    const referenceId = event?.data?.referenceId;
    if (!referenceId) return;

    // Remove from top-level rowData
    this.rowData = this.rowData.filter(data => data.referenceId !== referenceId);

    // Remove from shipmentItems of any parent
    this.rowData.forEach(parent => {
      if (parent.shipmentItems) {
        parent.shipmentItems = parent.shipmentItems.filter(child => child.referenceId !== referenceId);
      }
    });

    this.rowData = [...this.rowData];

    this.gridApi.setRowData(this.rowData);
  }


  onAddNewAction(event: any) {
    if (!event.node.expanded) this.gridApi.setExpandedById(event.node.rowId, true);

    const data = {
      shipmentItemId: null,
      commodity: null,
      commodityId: null,
      commodityRemark: null,
      hsCode: null,
      packageAmount: null,
      pcs: null,
      dimensionWidth: null,
      dimensionHeight: null,
      dimensionLength: null,
      weight: null,
      cbm: null,
      referenceId: uuidv4(),
      parentId: event.node.data.referenceId,
    }

    const parent = this.rowData.find(data => data.referenceId === event.node.data.referenceId);

    parent.shipmentItems?.unshift(data);

    const newShipment = _.clone(parent.shipmentItems);

    this.gridApi.setDetailRowData(event.node, newShipment);
  }


  onModalSelectionChanged(event: any) {

    const {field} = event?.column || {};
    const fieldData = event.data || {};

  }

  protected readonly maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;
}
