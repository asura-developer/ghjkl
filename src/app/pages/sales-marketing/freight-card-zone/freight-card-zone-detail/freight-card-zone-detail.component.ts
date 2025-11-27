import { Component, HostListener, ViewChild } from '@angular/core';
import { FormControl, FormGroupDirective, Validators } from '@angular/forms';
import { FreightCardZone } from 'src/app/data/models/freight-card-zone';
import { FreightCardZoneService } from '../freight-card-zone.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { ColDef, GetDetailRowDataParams, GridApi, GridReadyEvent, IRowNode, RowGroupOpenedEvent, ValueGetterParams } from '@ag-grid-community/core';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { CellLocationSelectModalComponent } from 'src/app/components/cell-location-select-modal/cell-location-select-modal.component';
import lodash from 'lodash';
import { CellOptionSelectorComponent } from 'src/app/components/cell-option-selector/cell-option-selector.component';
import { AdditionalChargeOptions, ChargeableOptions, ChargeStatusOptions } from 'src/app/data/models/constants/title-status-option.const';
import { CellDualInputValueComponent } from 'src/app/components/cell-dual-input-value/cell-dual-input-value.component';
import { CurrencySelection } from 'src/app/data/models/currency.model';
import { CellCommodityTypeComponent } from 'src/app/components/cell-commodity-type/cell-commodity-type.component';
import { CellModalSectionComponent } from 'src/app/components/cell-modal-section/cell-modal-section.component';
import { PermissionService } from 'src/app/data/services/permission.service';
import { CurrencyService } from 'src/app/pages/admin/currency/currency.service';

@Component({
  selector: 'app-freight-card-zone-detail',
  templateUrl: './freight-card-zone-detail.component.html',
  styleUrl: './freight-card-zone-detail.component.scss'
})
export class FreightCardZoneDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private destinationGridApi!: GridApi;
  private originGridApi!: GridApi;
  private zoneRateGridApi!: GridApi;
  public detailGridApis = new Map<string, GridApi>();

  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  freightCardZoneData?: FreightCardZone;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  freightCardZoneId?: string;
  freightCardZoneCode?: string;
  freightCardZoneTitle?: string;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;
  public rowCurrencyData: any[] = [];
  public rowFreightCardZoneOriginData: any[] = [];
  public rowFreightCardZoneDestinationData: any[] = [];
  public rowFreightCardZoneRateData: any[] = [];
  
  deleteFreightCardZoneDestinationIds: any = [];
  deleteFreightCardZoneOriginIds: any = [];
  deleteFreightCardZoneRateIds: any = [];
  deleteFreightCardZoneRateCommodityTypeIds: any = [];

  defaultCurrency: CurrencySelection = {};

  public defaultColDef: ColDef = {
    minWidth: 80,
    width: 200,
    editable: false,
    sortable: true,
    unSortIcon: false,
    resizable: true,
    suppressHeaderMenuButton: true,
  };

  columnOriginDefs: ColDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (params.node.rowIndex + 1); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'origin-location',
      headerName: 'Location',
      flex: 1,
      cellRenderer: CellLocationSelectModalComponent,
      cellRendererParams: {  placeholder: 'Location'}
    },
    {
      field: 'action',
      headerName: '#',
      cellRendererParams: { disabled_action_status: 1, deleted_status: 1},
      sortable: false,
      minWidth: 50,
      maxWidth: 50
    },
  ];

  columnDestinationDefs: ColDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (params.node.rowIndex + 1); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'destination-location',
      headerName: 'Location',
      flex: 1,
      cellRenderer: CellLocationSelectModalComponent,
      cellRendererParams: {  placeholder: 'Location'}
    },
    {
      field: 'action',
      headerName: '#',
      cellRendererParams: { disabled_action_status: 1, deleted_status: 1},
      sortable: false,
      minWidth: 50,
      maxWidth: 50
    },
  ];

  columnZoneRateDefs: ColDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (params.node.rowIndex + 1); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 80,
      maxWidth: 80,
      cellRenderer: 'agGroupCellRenderer'
    },
    {
      field: 'action',
      headerName: 'Action',
      cellRendererParams: { disabled_action_status: 1, deleted_status: 1, add_new_status: 1},
      sortable: false,
      minWidth: 80,
			maxWidth: 80,
    },
    {
      field: 'chargeableOption',
      headerName: 'Option',
      sortable: false,
      width: 170,
      cellRenderer: CellOptionSelectorComponent,
      cellRendererParams: { options: ChargeableOptions }
    },
    {
      field: 'chargeableValue',
      headerName: 'Value',
      sortable: false,
      cellRenderer: CellDualInputValueComponent,
      cellRendererParams: { 
        type: 'number',
        placeholderStart: 'Enter amount',
        placeholderEnd: 'Enter amount'
      },
      width: 260,
      valueGetter: (params) => ({
        start: params.data.minValue,
        end: params.data.maxValue,
        unit: 'kg',
      })
    },
    {
      field: 'freight',
      headerName: 'Freight',
      sortable: false,
      cellRenderer: CellDualInputValueComponent,
      cellRendererParams: {
        type: 'number',
        placeholderStart: 'Enter amount',
        placeholderEnd: 'Enter amount',
        currency_status: 1,
      },
      width: 260,
      valueGetter: (params) => ({
        start: params.data.basicPrice,
        end: params.data.price
      })
    },
    {
      field: 'rateOption',
      headerName: 'Charge Status',
      sortable: false,
      width: 170,
      cellRenderer: CellOptionSelectorComponent,
      cellRendererParams: { options: ChargeStatusOptions}
    },
    
  ];

  public detailCellRendererParams: any = {

    detailGridOptions: {
      columnDefs: [
        {
          field: 'rowIndex',
          headerName: 'Nº',
          valueGetter: (params: ValueGetterParams) => params.node.rowIndex + 1,
          cellClass: 'locked-col',
          lockPosition: 'left',
          sortable: false,
          minWidth: 55,
          maxWidth: 55,
        },
        {
          field: 'action',
          headerName: 'Action',
          cellRendererParams: { disabled_action_status: 1, deleted_status: 1 },
          sortable: false,
          minWidth: 80,
          maxWidth: 80,
        },
        {
          field: 'commodityType',
          headerName: 'Commodity Type',
          cellRenderer: CellCommodityTypeComponent,
          width: 210,
          valueFormatter: (params) => params.value?.commodityTypeTitle ?? null,
        },
        {
          field: 'additionalOption',
          headerName: 'Option',
          cellRenderer: CellOptionSelectorComponent,
          cellRendererParams: { options: AdditionalChargeOptions },
        },
        {
          field: 'basicPrice',
          headerName: 'Basic Fee',
          width: 170,
          cellRenderer: CellModalSectionComponent,
          cellRendererParams: { placeholder: 'Enter amount', type: 'number', unit: 'USD'},
        },
        {
          field: 'price',
          headerName: 'Freight',
          width: 170,
          cellRenderer: CellModalSectionComponent,
          cellRendererParams: { placeholder: 'Enter amount', type: 'number', unit: 'USD'},
        },
      ],

      defaultColDef: {
        minWidth: 60,
        width: 200,
        editable: false,
        sortable: false,
        unSortIcon: false,
        resizable: true,
        suppressHeaderMenuButton: true
      },

      context: { componentParent: this },

      onGridReady: (params: GridReadyEvent) => {

        if (!params.api) return;

        params.api.forEachNode((node) => {

          if (node.data && node.data.parentId) {
            this.detailGridApis.set(node.data.parentId, params.api);
          }
        });

        params.api.hideOverlay();
      },
    },

    getDetailRowData: ({ successCallback, data: { freightCardZoneRateCommodityTypes } }: GetDetailRowDataParams) => successCallback(freightCardZoneRateCommodityTypes),

  };
  
  constructor(
    
    private freightCardZoneService: FreightCardZoneService,
    private tabMenuService: TabMenuService,
    private currencyService: CurrencyService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private permission: PermissionService,
    private datePipe: DatePipe) {

    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    this.gridFixedSize();
    this.loadCurrencyData();
    
    if (this.mainData && this.mainData.data) { // OPERATION
      
      if (this.mainData?.data?.freightCardZoneId) { // LOAD DETAIL

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.freightCardZoneId);
      }
    } else { // ADD NEW

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = window.innerHeight - 406 - 48;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onOriginGridReady(params: GridReadyEvent) {

    this.originGridApi = params.api;
    this.originGridApi.hideOverlay();
  }

  onDestinationGridReady(params: GridReadyEvent) {

    this.destinationGridApi = params.api;
    this.destinationGridApi.hideOverlay();
  }

  onZoneRateGridReady(params: GridReadyEvent) {

    this.zoneRateGridApi = params.api;
    this.zoneRateGridApi.hideOverlay();
  }

  updatedOriginsGridRenderer() {
    
    if(!this.originGridApi) return;
    
    this.originGridApi.setGridOption('rowData', this.rowFreightCardZoneOriginData);
    this.originGridApi.forEachNode((rowNode: IRowNode) => {

      rowNode.data.submitted = this.submitted;
      rowNode.data.allowedEdit = this.allowedEdit;
      rowNode.data.notAllowEdit = this.notAllowEdit;
    });

    this.originGridApi.refreshCells({ force: true });
  }

  updatedDestinationsGridRenderer() {
    
    if(!this.destinationGridApi) return;
    
    this.destinationGridApi.setGridOption('rowData', this.rowFreightCardZoneDestinationData);
    this.destinationGridApi.forEachNode((rowNode: IRowNode) => {

      rowNode.data.submitted = this.submitted;
      rowNode.data.allowedEdit = this.allowedEdit;
      rowNode.data.notAllowEdit = this.notAllowEdit;
    });

    this.destinationGridApi.refreshCells({ force: true });
  }

  updatedZoneRateGridRenderer() {

    if (!this.zoneRateGridApi) return;

    const expandedNodes = new Set<string>();
    this.zoneRateGridApi.forEachNode((node) => {
        if (node?.expanded && node?.data?.referenceId) {
            expandedNodes.add(node.data.referenceId);
        }
    });

    this.zoneRateGridApi.setGridOption('rowData', this.rowFreightCardZoneRateData);

    this.zoneRateGridApi.forEachNode((rowNode: IRowNode) => {

        rowNode.data.submitted = this.submitted;
        rowNode.data.allowedEdit = this.allowedEdit;
        rowNode.data.notAllowEdit = this.notAllowEdit;

        if (Array.isArray(rowNode.data.freightCardZoneRateCommodityTypes)) {

            rowNode.data.freightCardZoneRateCommodityTypes.forEach((commodityType) => {

                commodityType.submitted = this.submitted;
                commodityType.allowedEdit = this.allowedEdit;
                commodityType.notAllowEdit = this.notAllowEdit;
                commodityType.parentId = rowNode.data.referenceId;
            });
        }
    });

    this.zoneRateGridApi.forEachNode((node) => {
        if (expandedNodes.has(node.data.referenceId)) {
            node.setExpanded(true);
        }
    });

    this.zoneRateGridApi.refreshCells({ force: true });
  }

  updatedAllRender(){

    this.updatedOriginsGridRenderer();
    this.updatedDestinationsGridRenderer();
    this.updatedZoneRateGridRenderer();
  }

  onOriginSelectionChanged(event: any) {

    if(this.rowFreightCardZoneOriginData && this.rowFreightCardZoneOriginData.length > 0) {

      this.rowFreightCardZoneOriginData.forEach((item) => {

        item.f = this.f;
        item.selected = 1;
        item.submitted = this.submitted;
        item.allowedEdit = this.allowedEdit;
        item.notAllowEdit = this.notAllowEdit;
        item.referenceStatus = 1;
      });
    }
  }

  onDestinationSelectionChanged(event: any) {

    if(this.rowFreightCardZoneDestinationData && this.rowFreightCardZoneDestinationData.length > 0) {
      
      this.rowFreightCardZoneDestinationData.forEach((item) => {

        item.f = this.f;
        item.selected = 1;
        item.submitted = this.submitted;
        item.allowedEdit = this.allowedEdit;
        item.notAllowEdit = this.notAllowEdit;
        item.referenceStatus = 2;
      });
    }
  }
  
  onZoneRateSelectionChanged(event: any) {
    
    if(this.rowFreightCardZoneRateData && this.rowFreightCardZoneRateData.length > 0) {
      
      this.rowFreightCardZoneRateData.forEach((item) => {

        item.f = this.f;
        item.selected = 1;
        item.submitted = this.submitted;
        item.allowedEdit = this.allowedEdit;
        item.notAllowEdit = this.notAllowEdit;
        item.referenceStatus = 3;
        
        if (Array.isArray(item.freightCardZoneRateCommodityTypes)) {

          item.freightCardZoneRateCommodityTypes.forEach((itemDetail) => {
            itemDetail.f = this.f;
            itemDetail.selected = 1;
            itemDetail.notAllowEdit = this.notAllowEdit;
            itemDetail.allowedEdit = this.allowedEdit;
            itemDetail.parentId = item.referenceId;
            itemDetail.referenceStatus = 4;
          });
        }
      });
    }
  }

  onRowGroupOpened(event: RowGroupOpenedEvent) {}
  
  setDefaultCurrency(): void {

    this.defaultCurrency = this.rowCurrencyData?.find(

      (currency: CurrencySelection) => currency.currencyCode === 'USD'
    ) || this.rowCurrencyData?.[0] || {} as CurrencySelection;
  }

  navItemIndexChanged(event: any) { }

  //#region ACTION

  rowLocationSelectionChanged(row:any){

    let referenceId = row.data?.referenceId ?? null;
    let field = this.removeCellAndLastIndex(row.control) ?? null;
    const location = row.value?.location;
    this.formControlSetValue(row.control ?? null, row.value ?? null);

    if (referenceId && field) {

      switch (field) {

        case 'origin-location': {

            const originLocation = this.rowFreightCardZoneOriginData.find(row => row.referenceId === referenceId);
            if (originLocation) {

              if (this.checkUniqueLocation(location, field)) {

                originLocation.country = location?.country ?? null;
                originLocation.province = location?.province ?? null;
                originLocation.district = location?.district ?? null;
                originLocation.commune = location?.commune ?? null;
                originLocation.village = location?.village ?? null;

                this.originGridApi?.applyTransaction({ update: [originLocation] });
                this.originGridApi?.refreshCells({ force: true });
              }
            }
        } break;

        case 'destination-location': {

            const destinationLocation = this.rowFreightCardZoneDestinationData.find(row => row.referenceId === referenceId);
            if (destinationLocation) {

              if (this.checkUniqueLocation(location, field)) {

                destinationLocation.country = location?.country ?? null;
                destinationLocation.province = location?.province ?? null;
                destinationLocation.district = location?.district ?? null;
                destinationLocation.commune = location?.commune ?? null;
                destinationLocation.village = location?.village ?? null;

                this.destinationGridApi?.applyTransaction({ update: [destinationLocation] });
                this.destinationGridApi?.refreshCells({ force: true });
              }
            }
        } break;

        default: break;
      }
    }
  }

  rowDualInputChanged(row: any) {

    let referenceId = row.data?.referenceId ?? null;
    let field = this.removeCellAndLastIndex(row.control) ?? null;

    const parsedStartValue = row.value?.start !== undefined && row.value?.start !== null && row.value?.start !== ""
        ? parseFloat(row.value.start) 
        : null;

    const parsedEndValue = row.value?.end !== undefined && row.value?.end !== null && row.value?.end !== ""
        ? parseFloat(row.value.end) 
        : null;

    this.formControlSetValue(row.control ?? null, this.isValidRange(parsedStartValue, parsedEndValue) ? { start: parsedStartValue, end: parsedEndValue } : null);

    if (referenceId && field) {

      const zoneRate = this.rowFreightCardZoneRateData.find(row => row.referenceId == referenceId);
      
      if (zoneRate) { 

        switch (field) {
          
          case 'chargeableValue': {zoneRate.minValue = parsedStartValue; zoneRate.maxValue = parsedEndValue;} break;

          case 'freight': { zoneRate.basicPrice = parsedStartValue; zoneRate.price = parsedEndValue; } break;

          default: break;
        }
      }
    }
  }
  
  rowModalChanged(row: any) {
    
    let field = this.removeCellAndLastIndex(row.control) ?? null;
    let parentId = row.data.parentId;
    let referenceId = row.data?.referenceId ?? null;
    const referenceStatus = row.data?.referenceStatus ?? null;
    
    if(referenceId && field && referenceStatus === 4) {

      const freightCardZoneRate = this.rowFreightCardZoneRateData.find(row => row.referenceId == parentId);
      const freightCardZoneRateCommodityType = freightCardZoneRate.freightCardZoneRateCommodityTypes.find(row => row.referenceId == referenceId);
      
      if (freightCardZoneRateCommodityType) {

        const parsedValue = row.value !== undefined && row.value !== null && row.value !== "" ? parseFloat(row.value) : null;
        
        switch (field) {

          case 'basicPrice': {

            let valid = this.isValidRange(parsedValue, freightCardZoneRateCommodityType.price);
            this.formControlSetValue(row.control ?? null, valid ? parsedValue : null);
            freightCardZoneRateCommodityType.basicPrice = parsedValue;

          } break;
          
          case 'price': {

            let valid = this.isValidRange(freightCardZoneRateCommodityType.basicPrice, parsedValue);
            this.formControlSetValue(row.control ?? null, valid ? parsedValue : null);
            freightCardZoneRateCommodityType.price = parsedValue;

          } break;
          
          default: break;
        }
      }
    }
  }

  isValidRange(start: number | null, end: number | null): boolean {
    
    const validStart = start !== null && start >= 0;
    const validEnd = end !== null && end >= 0;
    
    return validStart && validEnd && start < end;
  }

  rowOptionSelectionChanged(row: any) {

    let referenceId = row.data?.referenceId ?? null;
    let field = row.field ?? null;
    let parentId = row.data.parentId;
    const referenceStatus = row.data?.referenceStatus ?? null;
    this.formControlSetValue(row.control ?? null, row.value ?? null);

    if (referenceId && field) {

      if (referenceStatus === 3) {

        const zoneRate = this.rowFreightCardZoneRateData.find(row => row.referenceId == referenceId);
        
        if (field === 'chargeableOption') {

          zoneRate.chargeableOption = row.value;
        } 
        else if (field === 'rateOption') {
          
          zoneRate.rateOption = row.value;
        }

      } else if (referenceStatus === 4) {

        const freightCardZoneRate = this.rowFreightCardZoneRateData.find(row => row.referenceId == parentId);
        const freightCardZoneRateCommodityType = freightCardZoneRate.freightCardZoneRateCommodityTypes.find(row => row.referenceId == referenceId);
        
        if (freightCardZoneRateCommodityType && field === 'additionalOption') {
          
          freightCardZoneRateCommodityType.additionalOption = row.value;
        }
      }
    }
  }

  rowCurrencySelectionChanged(row: any) {

    const referenceId = row.data?.referenceId;
    const field = this.removeCellAndLastIndex(row.control);
    
    if (referenceId && field === 'freight') {

      const zoneRate = this.rowFreightCardZoneRateData.find(r => r.referenceId === referenceId);
      
      if (zoneRate) { zoneRate.currency = row.value; }

    }
  }

  rowCommodityTypeSelectionChanged(row: any) {

    let referenceId = row.data?.referenceId ?? null;
    let field = this.removeCellAndLastIndex(row.control) ?? null;
    let parentId = row.data.parentId;
    const referenceStatus = row.data?.referenceStatus ?? null;
    this.formControlSetValue(row.control ?? null, row.value ?? null);

    if (referenceId && field) {

      if (referenceStatus === 4) {

        const freightCardZoneRate = this.rowFreightCardZoneRateData.find(row => row.referenceId == parentId);
        const freightCardZoneRateCommodityType = freightCardZoneRate.freightCardZoneRateCommodityTypes.find(row => row.referenceId == referenceId);
        
        if (freightCardZoneRateCommodityType && field === 'commodityType') {
          
          freightCardZoneRateCommodityType.commodityType = row.value;
        }
      }
    }
  }

  addOriginLocation(){

    const originLocation = {
      referenceId: this.generateReferenceId(),
      country: null,
      province: null,
      district: null,
      commune: null,
      village: null,
      f: this.f,
      selected: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 1
    };

    this.rowFreightCardZoneOriginData = this.rowFreightCardZoneOriginData && this.rowFreightCardZoneOriginData.length > 0
      ? lodash.concat(this.rowFreightCardZoneOriginData, [originLocation])
      : [originLocation];

    if (this.originGridApi) {

      this.originGridApi.applyTransaction({ add: [originLocation] });
      this.originGridApi.refreshCells({ force: true });
    }

  }
  
  addDestinationLocation(){

    const destinationLocation = {

      referenceId: this.generateReferenceId(),
      country: null,
      province: null,
      district: null,
      commune: null,
      village: null,
      f: this.f,
      selected: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 2
    };

    this.rowFreightCardZoneDestinationData = this.rowFreightCardZoneDestinationData && this.rowFreightCardZoneDestinationData.length > 0 
      ? lodash.concat(this.rowFreightCardZoneDestinationData, [destinationLocation])
      : [destinationLocation];

    if (this.destinationGridApi) {

      this.destinationGridApi.applyTransaction({ add: [destinationLocation] });
      this.destinationGridApi.refreshCells({ force: true });
    }

  }
  
  addZoneRateAction(){

    let zoneRate = {

      referenceId: this.generateReferenceId(),
      chargeableOption: 1,
      chargeableRate: null,
      minValue: null,
      maxValue: null,
      basicPrice: null,
      price: null,
      currency: this.defaultCurrency,
      usdBasicPrice: null,
      usdPrice: null,
      rateOption: 1,
      freightCardZoneRateCommodityTypes: [],
      f: this.f,
      selected: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3
    };

    this.rowFreightCardZoneRateData = this.rowFreightCardZoneRateData && this.rowFreightCardZoneRateData.length > 0
      ? lodash.concat(this.rowFreightCardZoneRateData, [zoneRate])
      : [zoneRate];

    if(this.zoneRateGridApi) {

      this.zoneRateGridApi.applyTransaction({ add: [zoneRate] });
      this.zoneRateGridApi.refreshCells({ force: true });
    }

  }
  

  rowActionAddNew(row: any) {

    const referenceId = row?.data?.referenceId;
    const referenceStatus = row?.data?.referenceStatus ?? null;

    if (!referenceId || referenceStatus !== 3) return;

    const freightCardZoneRate = this.rowFreightCardZoneRateData.find(item => item.referenceId === referenceId);
    
    if (!freightCardZoneRate) return;
    
    if (!freightCardZoneRate.freightCardZoneRateCommodityTypes) {

      freightCardZoneRate.freightCardZoneRateCommodityTypes = [];
    }

    const newFreightCardZoneRateCommodityType = {

      referenceId: this.generateReferenceId(),
      f: this.f,
      selected: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      parentId: freightCardZoneRate.referenceId,
      referenceStatus: 4,
      commodityType: null,
      basicPrice: null,
      price: null,
      usdBasicPrice: null,
      usdPrice: null,
      additionalOption: 1
    };
    
    freightCardZoneRate.freightCardZoneRateCommodityTypes.push(newFreightCardZoneRateCommodityType);
    
    this.zoneRateGridApi.applyTransaction({ update: [freightCardZoneRate] });

    this.zoneRateGridApi.forEachNode((node) => { 

      if (node.data.referenceId === referenceId) { node.setExpanded(true); }
    });

    const detailApi = this.detailGridApis.get(referenceId);

    if (detailApi) {

      detailApi.setGridOption('rowData', freightCardZoneRate.freightCardZoneRateCommodityTypes);
      detailApi.refreshCells();
    }

  }

  rowActionDeleted(row: any) {
    
    const referenceId = row.data?.referenceId;
    const parentId = row.data?.parentId;
    const referenceStatus = row.data?.referenceStatus ?? null;

    if (!referenceId || referenceStatus === null) return;

    switch (referenceStatus) {

        case 1: { // Origin Location

            const originLocationIndex = this.rowFreightCardZoneOriginData.findIndex(item => item.referenceId === referenceId);
            if (originLocationIndex !== -1) {

              const originLocation = this.rowFreightCardZoneOriginData[originLocationIndex];
              if (originLocation.freightCardZoneOriginId) {

                  this.deleteFreightCardZoneOriginIds = this.deleteFreightCardZoneOriginIds ?? [];
                  this.deleteFreightCardZoneOriginIds.push(originLocation.freightCardZoneOriginId);
              }

              this.rowFreightCardZoneOriginData.splice(originLocationIndex, 1);
              this.originGridApi?.applyTransaction({ remove: [originLocation] });

            }
        } break;

        case 2: { // Destination Location

          const destinationLocationIndex = this.rowFreightCardZoneDestinationData.findIndex(item => item.referenceId === referenceId);
          if (destinationLocationIndex !== -1) {

            const destinationLocation = this.rowFreightCardZoneDestinationData[destinationLocationIndex];
            if (destinationLocation.freightCardZoneDestinationId) {

                this.deleteFreightCardZoneDestinationIds = this.deleteFreightCardZoneDestinationIds ?? [];
                this.deleteFreightCardZoneDestinationIds.push(destinationLocation.freightCardZoneDestinationId);
            }

            this.rowFreightCardZoneDestinationData.splice(destinationLocationIndex, 1);
            
            if (!this.destinationGridApi) return;
            this.destinationGridApi.applyTransaction({ remove: [destinationLocation] });
          }

        } break;

        case 3: { // Freight Rate

          const zoneRateIndex = this.rowFreightCardZoneRateData.findIndex(item => item.referenceId === referenceId);
          if (zoneRateIndex !== -1) {

            const zoneRate = this.rowFreightCardZoneRateData[zoneRateIndex];

            if (zoneRate.freightCardZoneRateId) {

                this.deleteFreightCardZoneRateIds = this.deleteFreightCardZoneRateIds ?? [];
                this.deleteFreightCardZoneRateIds.push(zoneRate.freightCardZoneRateId);
            }

            this.rowFreightCardZoneRateData.splice(zoneRateIndex, 1);
            
            if (!this.zoneRateGridApi) return;
            this.zoneRateGridApi.applyTransaction({ remove: [zoneRate] });
            
          }
        } break;
        
        case 4: { // Freight Card Zone Rate Commodity Type

          const freightCardZoneRate = this.rowFreightCardZoneRateData.find(row => row.referenceId == parentId);
            
          if (freightCardZoneRate) {
            const freightCardZoneRateCommodityTypeIndex = freightCardZoneRate.freightCardZoneRateCommodityTypes.findIndex(row => row.referenceId === referenceId);
            
            if (freightCardZoneRateCommodityTypeIndex !== -1) {
              const freightCardZoneRateCommodityType = freightCardZoneRate.freightCardZoneRateCommodityTypes[freightCardZoneRateCommodityTypeIndex];
              if (freightCardZoneRateCommodityType.freightCardZoneRateCommodityTypeId) {

                this.deleteFreightCardZoneRateCommodityTypeIds = this.deleteFreightCardZoneRateCommodityTypeIds ?? [];
                this.deleteFreightCardZoneRateCommodityTypeIds.push(freightCardZoneRateCommodityType.freightCardZoneRateCommodityTypeId);
              }

              freightCardZoneRate.freightCardZoneRateCommodityTypes.splice(freightCardZoneRateCommodityTypeIndex, 1);
              
              this.zoneRateGridApi?.applyTransaction({ update: [freightCardZoneRate] });

              const detailApi = this.detailGridApis.get(parentId);

              if (!detailApi) return;
              
              detailApi.setGridOption('rowData', freightCardZoneRate.freightCardZoneRateCommodityTypes);
              detailApi.refreshCells();

            }
          }
        } break;

        default: break;
    }
  }

  newAction(event: any) {

    if(!this.permission.canPerformAction(["NEWFCZ"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCardZoneCreate());
  }

  saveAction(event: any): void {

    if(!this.permission.canPerformAction(["SAVFCZ"])) return;

    this.createValidateFormControls();
    this.onSubmit();
  }

  unlockAction(event: any): void {

    if(!this.permission.canPerformAction(["UNLFCZ"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
      
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.freightCardZoneData);
    }

    this.updatedAllRender();
  }
  //#endregion ACTION

  getFreightCardZoneOrigins(){

    return this.rowFreightCardZoneOriginData.map((origin: any) => ({

      freightCardZoneOriginId: origin.freightCardZoneOriginId ?? null,
      countryId: origin.country?.countryId ?? null,
      provinceId: origin.province?.provinceId ?? null,
      districtId: origin.district?.districtId ?? null,
      communeId: origin.commune?.communeId ?? null,
      villageId: origin.village?.villageId ?? null
    }));
  }

  getFreightCardZoneDestinations() {

    return this.rowFreightCardZoneDestinationData.map((destination: any) => ({

      freightCardZoneDestinationId: destination.freightCardZoneDestinationId ?? null,
      countryId: destination.country?.countryId ?? null,
      provinceId: destination.province?.provinceId ?? null,
      districtId: destination.district?.districtId ?? null,
      communeId: destination.commune?.communeId ?? null,
      villageId: destination.village?.villageId ?? null
    }));
  }

  getFreightCardZoneRates() {
    
    return this.rowFreightCardZoneRateData.map((zoneRate: any) => ({

      freightCardZoneRateId: zoneRate.freightCardZoneRateId ?? null,
      chargeableOption: zoneRate.chargeableOption ?? null,
      minValue: zoneRate.minValue ?? null,
      maxValue: zoneRate.maxValue ?? null,
      basicPrice: zoneRate.basicPrice ?? null,
      price: zoneRate.price ?? null,
      currencyId: zoneRate.currency?.currencyId ?? null,
      usdBasicPrice: zoneRate.basicPrice ?? null,
      usdPrice: zoneRate.price ?? null,
      currencyRate: zoneRate.currencyRate ?? null,
      rateOption: zoneRate.rateOption ?? null,

      freightCardZoneRateCommodityTypes: zoneRate.freightCardZoneRateCommodityTypes?.map((rateCommodityType: any) => ({
        
        freightCardZoneRateCommodityTypeId: rateCommodityType.freightCardZoneRateCommodityTypeId ?? null,
        commodityTypeId: rateCommodityType.commodityType?.commodityTypeId ?? null,
        basicPrice: rateCommodityType.basicPrice ?? null,
        price: rateCommodityType.price ?? null,
        usdBasicPrice: rateCommodityType.basicPrice ?? null,
        usdPrice: rateCommodityType.price ?? null,
        additionalOption: rateCommodityType.additionalOption ?? null,
      })) ?? [],

      deleteFreightCardZoneRateCommodityTypeIds: this.deleteFreightCardZoneRateCommodityTypeIds ?? [],
    }));

  }

  params() {

    return {

      freightCardZoneId: this.freightCardZoneId,
      freightCardZoneOrigins: this.getFreightCardZoneOrigins(),
      deleteFreightCardZoneOriginIds: this.deleteFreightCardZoneOriginIds || [],
      freightCardZoneDestinations: this.getFreightCardZoneDestinations(),
      deleteFreightCardZoneDestinationIds: this.deleteFreightCardZoneDestinationIds || [],
      freightCardZoneRates: this.getFreightCardZoneRates(),
      deleteFreightCardZoneRateIds: this.deleteFreightCardZoneRateIds || [],
      enableStatus: this.enableStatus ? 1 : 0,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss'),
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss'),
      createdBy: this.createdBy?.userAuthId,
      createdAt: this.datePipe.transform(this.createdAt, 'yyyy-MM-dd HH:mm:ss')
    }
  }

  onSubmit(): void {

    this.submitted = true;
    this.updatedAllRender();
    
    if (this.validateRangeErrors()) { 

      this.toastr.error('Invalid range!', 'Validation!');
      return;
    }
  
    if (!this.f.form.valid) {

      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }
    if (this.validateRequiredData()) { return; }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;
      
      this.freightCardZoneService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.freightCardZoneId ?? null, this.operationStatus);
            this.spinner.hide();

          } else {

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
          }

          this.spinner.hide();
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  loadCurrencyData(){

    const params = {
      search: null,
      activeStatus: 1,
      enableStatus: 1,
      sorting: [{field: "currencyCode",status: "asc"}]
    };

    this.currencyService.loadModalData(params).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.rowCurrencyData = data;
        this.setDefaultCurrency();
        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();
      }
    });
  }
  
  loadDetail(freightCardZoneId: string, status: number = 0) {

    if (freightCardZoneId) {
    
      this.spinner.show();

      this.freightCardZoneService.loadDetail({ freightCardZoneId }).subscribe({
        
        next: (res: any) => {

          this.saveSubmitted = false;

          if ((res.success && res.payload) ?? false) {

            this.freightCardZoneData = res.payload;

            this.passData(this.freightCardZoneData);

            if (status == 1 && this.freightCardZoneCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-FREIGHT-CARD-ZONE', this.tabMenuService.freightCardZoneCreate(this.freightCardZoneId, this.freightCardZoneTitle ?? this.freightCardZoneCode, this.freightCardZoneData));
            }
          }

          this.spinner.hide();
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });

    }
  }

  passData(res: any) {

    this.freightCardZoneId = res.freightCardZoneId;
    this.freightCardZoneCode = res.freightCardZoneCode;
    this.freightCardZoneTitle = res.freightCardZoneTitle;

    this.rowFreightCardZoneOriginData = res.freightCardZoneOrigins.map(rowData => ({
      ...rowData,
      f: this.f,
      selected: 1,
      referenceId: this.generateReferenceId(),
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 1,
    }));
    this.deleteFreightCardZoneOriginIds = [];

    this.rowFreightCardZoneDestinationData =  res.freightCardZoneDestinations.map(rowData => ({
      ...rowData,
      f: this.f,
      selected: 1,
      referenceId: this.generateReferenceId(),
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 2,
    }));
    this.deleteFreightCardZoneDestinationIds = [];

    this.rowFreightCardZoneRateData = res.freightCardZoneRates.map(freightCardZoneRate => ({
      ...freightCardZoneRate,
      f: this.f,
      selected: 1,
      referenceId: this.generateReferenceId(),
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,

      freightCardZoneRateCommodityTypes: freightCardZoneRate.freightCardZoneRateCommodityTypes.map(commodityType => ({
        ...commodityType,
        f: this.f,
        selected: 1,
        referenceId: this.generateReferenceId(),
        parentId: freightCardZoneRate.referenceId,
        submitted: this.submitted,
        allowedEdit: this.allowedEdit,
        notAllowEdit: this.notAllowEdit,
        referenceStatus: 4,
      }))
    }));
    this.deleteFreightCardZoneRateIds = [];
    this.deleteFreightCardZoneRateCommodityTypeIds = [];

    this.enableStatus = res.enableStatus == 1 ? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }

  checkUniqueLocation(location: any, field: string): boolean {
    if (location && location.country == null) return true;
  
    const uniqueLocations = new Set<string>();
  
    const generateLocationKey = (row: any): string => {
      return [
        row.country?.countryId || 'null',
        row.province?.provinceId || 'null',
        row.district?.districtId || 'null',
        row.commune?.communeId || 'null',
        row.village?.villageId || 'null',
      ].join('|');
    };
  
    const rowsToCheck = field === 'origin-location' ? this.rowFreightCardZoneOriginData : this.rowFreightCardZoneDestinationData;
  
    rowsToCheck?.forEach((row) => {
      const locationKey = generateLocationKey(row);
      uniqueLocations.add(locationKey);
    });
  
    const newLocationKey = generateLocationKey(location);
  
    if (uniqueLocations.has(newLocationKey)) {
      this.toastr.error('Duplicate field(s) found!', 'Validation!');
      return false;
    }
  
    return true;
  }
  
  removeFormControls() {

    Object.keys(this.f.form.controls).forEach(key => {

      if (key.length > 4 && (key.substring(0, 4) == 'cell')) {

        this.f.form.removeControl(key);
      }
    });
  }

  createValidateFormControls() {
    
    this.removeFormControls();

    let originColumns = this.originGridApi && !this.originGridApi.isDestroyed() ? this.originGridApi.getColumns() : [];
    let destinationColumns = this.destinationGridApi && !this.destinationGridApi.isDestroyed() ? this.destinationGridApi.getColumns() : [];
    let zoneRateColumns = this.zoneRateGridApi && !this.zoneRateGridApi.isDestroyed() ? this.zoneRateGridApi.getColumns() : [];
    
    originColumns.forEach(column => {

      if(column.getColDef().field == 'origin-location') {

        this.originGridApi.forEachNode((rowNode: IRowNode) => {
          
          let key = 'cell' + column.getColDef().field + '' + rowNode.rowIndex;

          this.f.form.addControl(key, new FormControl(rowNode.data.country ?? null, [Validators.required]));
          return;
        }); 
      }
    });

    destinationColumns.forEach(column => {

      if(column.getColDef().field == 'destination-location') {

        this.destinationGridApi.forEachNode((rowNode: IRowNode) => {

          let key = 'cell' + column.getColDef().field + '' + rowNode.rowIndex;

          this.f.form.addControl(key, new FormControl(rowNode.data.country ?? null, [Validators.required]));
          return;
        }); 
      }
    });

    zoneRateColumns.forEach(column => {
      
      if(column.getColDef().field == 'chargeableOption') {

        this.zoneRateGridApi.forEachNode((rowNode: IRowNode) => {

          let key = 'cell' + column.getColDef().field + '' + rowNode.data.referenceId;
          const chargeableOption = rowNode.data.chargeableOption === "null" ? null : rowNode.data.chargeableOption ?? null;

          this.f.form.addControl(key, new FormControl(chargeableOption, [Validators.required]));
          return;
        }); 
      }

      if(column.getColDef().field == 'chargeableValue') {

        let previousMaxValue: number | null = null;

        this.zoneRateGridApi.forEachNode((rowNode: IRowNode) => {
          
          let key = 'cell' + column.getColDef().field + '' + rowNode.data.referenceId;
          const minValue = rowNode.data.minValue ?? null;
          const maxValue = rowNode.data.maxValue ?? null;
          const isValid = this.isValidRange(minValue, maxValue) && (previousMaxValue === null || minValue >= previousMaxValue);

          if (minValue === null || maxValue === null) {

            this.f.form.addControl(key, new FormControl(null, [Validators.required]));

          } else {

            this.f.form.addControl(key, new FormControl({ start: minValue, end: maxValue }, [Validators.required, (control) => isValid ? null : { rangeInvalid: true } ]));
          }
          
          previousMaxValue = maxValue;
          return;
        });
      }

      if (column.getColDef().field === 'freight') {

        let previousPrice: number | null = null;
      
        this.zoneRateGridApi.forEachNode((rowNode: IRowNode) => {

          let key = 'cell' + column.getColDef().field + '' + rowNode.data.referenceId;
          const basicPrice = rowNode.data.basicPrice ?? null;
          const price = rowNode.data.price ?? null;
          const isValid = this.isValidRange(basicPrice, price) && (previousPrice === null || basicPrice >= previousPrice);
      
          if (basicPrice === null || price === null) {

            this.f.form.addControl(key, new FormControl(null, [Validators.required]));
          } else {
            
            this.f.form.addControl(key, new FormControl({ start: basicPrice, end: price }, [Validators.required, (control) => isValid ? null : { rangeInvalid: true } ]));
          }
    
          previousPrice = price;
          return;
        });
      }
      

      if(column.getColDef().field == 'rateOption') {

        this.zoneRateGridApi.forEachNode((rowNode: IRowNode) => {

          let key = 'cell' + column.getColDef().field + '' + rowNode.data.referenceId;
          const rateOption = rowNode.data.rateOption === "null" ? null : rowNode.data.rateOption ?? null;

          this.f.form.addControl(key, new FormControl(rateOption, [Validators.required]));
          return;
        });
      }
    });

    this.zoneRateGridApi.forEachNode((parentNode: any) => {
      const parentData = parentNode.data;

      if (parentData && Array.isArray(parentData.freightCardZoneRateCommodityTypes)) {

        let previousPrice: number | null = null;

        parentData.freightCardZoneRateCommodityTypes.forEach((rowData) => {

          const basicPrice = rowData.basicPrice ?? null;
          const price = rowData.price ?? null;

          const controls = [
            { field: 'commodityType', value: rowData.commodityType },
            { field: 'additionalOption', value: rowData.additionalOption },
            { field: 'basicPrice', value: basicPrice },
            { field: 'price', value: price }
          ];

          controls.forEach(({ field, value }) => {
            
            if (value === null || value === "null") {

              parentNode.setExpanded(true);
              const key = `cell${field}${rowData.referenceId}`;
              this.f.form.addControl(key, new FormControl(null, [Validators.required]));
            }
          });
          
          if (basicPrice !== null && price !== null) {

            const keyBasicPrice = `cellbasicPrice${rowData.referenceId}`;
            const keyPrice = `cellprice${rowData.referenceId}`;
            const isValid = this.isValidRange(basicPrice, price) && (previousPrice === null || basicPrice >= previousPrice);

            if(!isValid) {
              parentNode.setExpanded(true);

              this.f.form.addControl(keyBasicPrice, new FormControl(basicPrice, [Validators.required, () => isValid ? null : { rangeInvalid: true } ]));
              this.f.form.addControl(keyPrice, new FormControl(price, [Validators.required, () => isValid ? null : { rangeInvalid: true } ]));
            }
            previousPrice = price;
          }

        });
      }


    });
  }

  validateRangeErrors(): boolean {
    let isInvalid = false;

    Object.keys(this.f.form.controls).forEach((key) => {

      const control = this.f.form.get(key);
      if (control?.errors?.rangeInvalid) {
        isInvalid = true;
      }
    });
    return isInvalid;
  }

  validateRequiredData() {

    if (!this.rowFreightCardZoneOriginData || this.rowFreightCardZoneOriginData.length === 0) {

      this.toastr.error('Origin(s) required!', 'Validation!');
      return true;
    }

    if (!this.rowFreightCardZoneDestinationData || this.rowFreightCardZoneDestinationData.length === 0) {

      this.toastr.error('Destination(s) required!', 'Validation!');
      return true;
    }

    if (!this.rowFreightCardZoneRateData || this.rowFreightCardZoneRateData.length === 0) {

      this.toastr.error('Freight rate(s) required!', 'Validation!');
      return true;
    }

    return false;
  }

  formControlSetValue(control: string = null, value: any = null) {

    if (control) {

      Object.keys(this.f.form.controls).forEach(key => {

        if (key == control) {
          // Set value to form control
          this.f.form.controls[control].setValue(value);

          return;
        }
      });
    }
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }

  generateReferenceId(): string {

    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }
}