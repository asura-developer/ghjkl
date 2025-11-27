import {Component, HostListener, ChangeDetectorRef} from '@angular/core';
import {ComponentsModule} from "../../../../components/components.module";
import {FormsModule} from "@angular/forms";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {ShipmentMethodService} from "../shipment-method.service";
import {ShipmentMethodSelection} from "../../../../data/models/shipment-method.model";
import {NgStyle} from "@angular/common";
import {OneGridModule} from "../../../../one-grid/one-grid.module";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";

@Component({
  selector: 'app-shipment-method-modal',
  standalone: true,
  imports: [
    ComponentsModule,
    FormsModule,
    NgStyle,
    OneGridModule
  ],
  templateUrl: './shipment-method-modal.component.html',
  styleUrl: './shipment-method-modal.component.scss'
})
export class ShipmentMethodModalComponent {

  height: string = (window.innerHeight - 400) + 'px';
  multipleSelected: boolean = false;
  search?: string;
  includeShipmentMethodIds: string[] = [];

  public defaultColumnDef: OneColumnDef<any> = {
    sortable: false,
    editable: false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 38,
      minWidth: 38,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
    },
    {
      field: "shippingMethodCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'shippingMethodTitle',
      headerName: 'Title',
      minWidth: 400,
      maxWidth: 400,
    }
  ];

  public multipleSelectColumnDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 38,
      minWidth: 38,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
    },
    {
      field: "shippingMethodCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'shippingMethodTitle',
      headerName: 'Title',
      minWidth: 400,
      maxWidth: 400,
    }
  ];

  // Initialize arrays to prevent undefined values
  public rowDataSelected: any[] = [];
  public rowData: any[] = [];
  public context: any;
  public gridApi: any;

  constructor(
    public modal: NgbActiveModal,
    private shipmentMethodService: ShipmentMethodService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef  // Add ChangeDetectorRef
  ) { this.context = { componentParent: this }; }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent<any>) {
    this.gridApi = params.api;
    this.loadData(1);
  }

  onSelectionChanged(event: any) {
    this.rowDataSelected = this.gridApi.getRowDataSelected();
  }

  searchKeyPressed(event: any) {
    if (event.keyCode == 13 && this.search && this.search.length > 0) {
      this.searchAction();
    }
  }

  resetAction() {
    this.search = null;
  }

  searchAction() {
    this.loadData(1);
  }

  rowActionSelected(row: any) {
    if (row.data) { this.modal.close({ shipmentMethods: row.data }); }
  }

  rowsActionSelected() {
    if (this.multipleSelected && this.rowDataSelected.length > 0) {
      let shipmentMethodData: ShipmentMethodSelection[] = this.rowDataSelected;
      this.modal.close({ shipmentMethods: shipmentMethodData });
    }
  }

  params() {
    return {
      search: this.search,
      shipmentServiceIds: this.includeShipmentMethodIds ?? [],
      activeStatus: 1,
      enableStatus: 1
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {
    this.spinner.show();

    this.shipmentMethodService.loadModalData(this.params(), pageNum, pageSize).subscribe({
      next: (res: any) => {
        // Clear data and trigger change detection
        this.rowData = [];
        this.rowDataSelected = [];
        
        this.rowData = res && res.data ? res.data : [];
        this.cdr.detectChanges();

        this.spinner.hide();
      },
      error: (err: ResponseError) => {
        this.spinner.hide();
        this.toastr.error(err.message, "Listing");
      }
    });
  }
}