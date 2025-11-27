import { ColDef, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { Component, HostListener } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { CellClickableLocationComponent } from 'src/app/components/cell-clickable-location/cell-clickable-location.component';
import { LocationService } from '../location.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-location-select-modal',
  templateUrl: './location-select-modal.component.html',
  styleUrl: './location-select-modal.component.scss'
})
export class LocationSelectModalComponent {

  multipleSelected: boolean = false;
  excludeLocationIds: string[] = [];
  height: string = (window.innerHeight - 400) + 'px';
  search?: string;
  total: number = 0;
  currentPage: number = 1;
  lastPage: number = 1;
  perPage: number = 1;
  firstRowIndex: number = 1;
  lastRowIndex: number = 1;
  pageSize: number = PageSizeOption[0].value;

  locationSuggestionRowData: any[] = [];
  countryRowData: any[] = [];
  provinceRowData: any[] = [];
  districtRowData: any[] = [];
  communeRowData: any[] = [];
  villageRowData: any[] = [];

  countryRowDataSelected: any = [];
  provinceRowDataSelected: any[] = [];
  districtRowDataSelected: any[] = [];
  communeRowDataSelected: any[] = [];
  villageRowDataSelected: any[] = [];

  currentStep = 1;
  selectedLocation: any = null;
  notSuggestionStatus = true;

  public defaultColDef: ColDef = {
    minWidth: 80,
    width: 120,
    editable: false,
    sortable: false,
    resizable: true,
    suppressHeaderMenuButton: true
  };

  locationSuggestionColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'locationTitle',
      headerName: "Location's Title",
      flex: 1
    }
  ];

  countryColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'countryTitle',
      headerName: "Country's Title",
      width: 220,
      cellRenderer: CellClickableLocationComponent,
      cellRendererParams: { locationStatus: 1 }
    },
    {
      field: "countryCode",
      headerName: 'Code',
      width: 100
    },
    {
      field: "countryShortCode",
      headerName: 'Short Code',
      width: 100
    }
  ];

  provinceColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'provinceTitle',
      headerName: "Province's Title",
      width: 220,
      cellRenderer: CellClickableLocationComponent,
    },
    {
      field: "provinceCode",
      headerName: 'Code',
      width: 100
    },
    {
      field: "provinceShortCode",
      headerName: 'Short Code',
      width: 100
    }
  ];

  districtColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'districtTitle',
      headerName: "District's Title",
      width: 220,
      cellRenderer: CellClickableLocationComponent,
    },
    {
      field: "districtCode",
      headerName: 'Code',
      width: 100
    },
    {
      field: "districtShortCode",
      headerName: 'Short Code',
      width: 100
    }
  ];

  communeColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'communeTitle',
      headerName: "Commune's Title",
      width: 220,
      cellRenderer: CellClickableLocationComponent,
    },
    {
      field: "communeCode",
      headerName: 'Code',
      width: 100
    },
    {
      field: "communeShortCode",
      headerName: 'Short Code',
      width: 100
    }
  ];

  villageColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'villageTitle',
      headerName: "Village's Title",
      width: 220,
      cellRenderer: CellClickableLocationComponent,
    },
    {
      field: "villageCode",
      headerName: 'Code',
      width: 100
    },
    {
      field: "villageShortCode",
      headerName: 'Short Code',
      width: 100
    }
  ];

  locationSteps = ["country", "province", "district", "commune", "village"];

  columnDefsMap: { [key: string]: any } = {
    country: this.countryColumnDefs,
    province: this.provinceColumnDefs,
    district: this.districtColumnDefs,
    commune: this.communeColumnDefs,
    village: this.villageColumnDefs
  };

  rowDataMap: { [key: string]: any } = {
    country: this.countryRowData,
    province: this.provinceRowData,
    district: this.districtRowData,
    commune: this.communeRowData,
    village: this.villageRowData
  };


  public context: any;
  gridApi: any;

  constructor(
    public modal: NgbActiveModal,
    private locationService: LocationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }

  ngOnInit(): void { }

  @HostListener('window:resize', ['$event'])

  onResize(event: any) {

    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  setStep(step: number) {

    this.currentStep = step;
  }

  onGridReady(params: GridReadyEvent<any>) {

    this.gridApi = params.api;
    this.gridApi.hideOverlay();

    if(this.notSuggestionStatus) {
      this.loadData();
    }
  }

  onFilterSearchChanged() {

    if(this.notSuggestionStatus) {

      this.gridApi.setGridOption('quickFilterText', this.search);
    }
  }

  locationSuggestionChanged(event: any) {

    this.notSuggestionStatus = event.target.checked;
    this.currentStep = 1;
    this.selectedLocation = '';
    this.locationSuggestionRowData = [];
  }

  onSelectionChanged(event: any) {}

  rowLocationClick(row: any) {

    const field = this.removeCellAndLastIndex(row.control) ?? null;

    switch (field) {

      case 'countryTitle':
        this.countryRowDataSelected = [row.data];
        this.updateSelectedLocation(row.data);
        this.setStep(2);
        break;

      case 'provinceTitle':
        this.provinceRowDataSelected = [row.data];
        this.updateSelectedLocation(row.data);
        this.setStep(3);
        break;

      case 'districtTitle':
        this.districtRowDataSelected = [row.data];
        this.updateSelectedLocation(row.data);
        this.setStep(4);
        break;

      case 'communeTitle':
        this.communeRowDataSelected = [row.data];
        this.updateSelectedLocation(row.data);
        this.setStep(5);
        break;

      case 'villageTitle':
        this.villageRowDataSelected = [row.data];
        this.updateSelectedLocation(row.data);
        break;

      default:
        break;
    }

    // Clear search after clicking
    this.search = null;
  }

  rowEllipsisClick(row: any) {
    const field = this.removeCellAndLastIndex(row.control) ?? null;

    switch (field) {
      case 'provinceTitle':
        this.setStep(1);
        this.selectedLocation = '';
        break;
      case 'districtTitle':
        this.setStep(2);
        this.selectedLocation = `${this.countryRowDataSelected[0]?.countryTitle} / `;
        break;
      case 'communeTitle':
        this.setStep(3);
        this.selectedLocation = `${this.countryRowDataSelected[0]?.countryTitle} / ${this.provinceRowDataSelected[0]?.provinceTitle} / `;
        break;
      case 'villageTitle':
        this.setStep(4);
        this.selectedLocation = `${this.countryRowDataSelected[0].countryTitle} / ${this.provinceRowDataSelected[0].provinceTitle} / ${this.districtRowDataSelected[0].districtTitle} / `;
        break;

      default:
        break;
    }
  }

  updateSelectedLocation(data: any): void {

    if (data) {
      switch (this.currentStep) {
        case 1:
          this.selectedLocation = data.countryTitle + ' / ';
          this.countryRowDataSelected = [data];
          break;

        case 2:
          this.selectedLocation = `${this.countryRowDataSelected[0].countryTitle} / ${data.provinceTitle} / `;
          this.provinceRowDataSelected = [data];
          break;

        case 3:
          this.selectedLocation = `${this.countryRowDataSelected[0].countryTitle} / ${this.provinceRowDataSelected[0].provinceTitle} / ${data.districtTitle} / `;
          this.districtRowDataSelected = [data];
          break;

        case 4:
          this.selectedLocation = `${this.countryRowDataSelected[0].countryTitle} / ${this.provinceRowDataSelected[0].provinceTitle} / ${this.districtRowDataSelected[0].districtTitle} / ${data.communeTitle} / `;
          this.communeRowDataSelected = [data];
          break;

        case 5:
          this.selectedLocation = `${this.countryRowDataSelected[0].countryTitle} / ${this.provinceRowDataSelected[0].provinceTitle} / ${this.districtRowDataSelected[0].districtTitle} / ${this.communeRowDataSelected[0].communeTitle} / ${data.villageTitle}`;
          this.villageRowDataSelected = [data];
          break;

        default: break;
      }
    }
  }

  searchKeyPressed(event: KeyboardEvent) {

    if (event.key === 'Enter' && this.search && this.search.length > 0) {
        this.searchAction();
    }
  }


  resetAction() {

    this.search = null;
  }

  searchAction() {

    this.loadData(1, this.pageSize);
  }

  rowActionSelected(row: any) {

    if (row.data) {
      let data: any = {
        country: null,
        province: null,
        district: null,
        commune: null,
        village: null
      };

      if(!this.notSuggestionStatus) { data = row.data; }

      if(this.notSuggestionStatus && this.currentStep < 6) {

        switch (this.currentStep) {

          case 1:
            data.country = row.data;
            break;

          case 2:
            data.country = this.countryRowDataSelected[0];
            data.province = row.data;
            break;

          case 3:
            data.country = this.countryRowDataSelected[0];
            data.province = this.provinceRowDataSelected[0];
            data.district = row.data;
            break;

          case 4:
            data.country = this.countryRowDataSelected[0];
            data.province = this.provinceRowDataSelected[0];
            data.district = this.districtRowDataSelected[0];
            data.commune = row.data;
            break;

          case 5:
            data.country = this.countryRowDataSelected[0];
            data.province = this.provinceRowDataSelected[0];
            data.district = this.districtRowDataSelected[0];
            data.commune = this.communeRowDataSelected[0];
            data.village = row.data;
            break;
        }
      }

      this.modal.close({ location: data });
    }

  }

  rowsActionSelected() {

    if (this.multipleSelected && this.countryRowDataSelected && this.countryRowDataSelected?.length > 0) {

      this.modal.close({ locations: this.countryRowDataSelected });
    }
  }

  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      excludeLocationIds: this.excludeLocationIds ?? [],
      sorting: [
        { field: 'countryTitle', status: 'asc' },
        { field: 'provinceTitle', status: 'asc' },
        { field: 'districtTitle', status: 'asc' },
        { field: 'communeTitle', status: 'asc' },
        { field: 'villageTitle', status: 'asc' }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    if(!this.notSuggestionStatus) {

      if (!this.search) { this.spinner.hide(); return; }

      this.loadSuggestionLocationSection(pageNum, pageSize);
    }

    if(this.currentStep < 6 && this.notSuggestionStatus) {

      switch (this.currentStep) {

        case 1: this.loadCountryData(pageNum, pageSize); break;
        case 2: this.loadProvinceData(pageNum, pageSize); break;
        case 3: this.loadDistrictData(pageNum, pageSize); break;
        case 4: this.loadCommuneData(pageNum, pageSize); break;
        case 5: this.loadVillageData(pageNum, pageSize); break;
        default: break;
      }
    }

  }

  loadSuggestionLocationSection(pageNum: number = 1, pageSize?: number){

    this.locationSuggestionRowData = [];

    this.locationService.loadLocationModalData(this.params(), pageNum, pageSize).subscribe({
      next: (res: any) => {
        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;
        this.locationSuggestionRowData = data;
        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    })
  }

  loadCountryData(pageNum: number = 1, pageSize?: number) {
    // Clear Data
    const params = {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      showNextLocationStatus: 1,
      excludeLocationIds: this.excludeLocationIds ?? [],
      sorting: [ { field: 'countryTitle', sort: 'asc' } ]
    }
    this.countryRowData = [];
    this.countryRowDataSelected = [];

    this.locationService.loadCountryModalData(params, pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;

        this.countryRowData = data;
        this.rowDataMap['country'] = this.countryRowData;

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });
  }

  loadProvinceData(pageNum: number = 1, pageSize?: number) {
    const params = {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      showNextLocationStatus: 1,
      countryIds: this.countryRowDataSelected ? this.countryRowDataSelected.map((item: any) => item.countryId) : [],
      sorting: [{ field: 'provinceTitle', sort: 'asc' }]
    };

    // Clear Data
    this.provinceRowData = [];
    this.provinceRowDataSelected = [];

    this.locationService.loadProvinceModalData(params, pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;

        this.provinceRowData = data;
        this.rowDataMap['province'] = this.provinceRowData;

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });
  }

  loadDistrictData(pageNum: number = 1, pageSize?: number) {
    // Clear Data
    this.districtRowData = [];
    this.districtRowDataSelected = [];

    const params = {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      showNextLocationStatus: 1,
      provinceIds: this.provinceRowDataSelected ? this.provinceRowDataSelected.map((item: any) => item.provinceId) : [],
      sorting: [{ field: "districtTitle", status: "asc" }]
    };

    this.locationService.loadDistrictModalData(params, pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;

        this.districtRowData = data;
        this.rowDataMap['district'] = this.districtRowData;

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });
  }

  loadCommuneData(pageNum: number = 1, pageSize?: number) {
    // Clear Data
    this.communeRowData = [];
    this.communeRowDataSelected = [];

    const params = {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      showNextLocationStatus: 1,
      districtIds: this.districtRowDataSelected ? this.districtRowDataSelected.map((item: any) => item.districtId) : [],
      sorting: [{ field: "communeTitle", status: "asc" }]
    };
    this.locationService.loadCommuneModalData(params, pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;

        this.communeRowData = data;
        this.rowDataMap['commune'] = this.communeRowData;

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });

  }

  loadVillageData(pageNum: number = 1, pageSize?: number) {
    // Clear Data
    this.villageRowData = [];
    this.villageRowDataSelected = [];

    const params = {

      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      showNextLocationStatus: 1,
      communeIds: this.communeRowDataSelected ? this.communeRowDataSelected.map((item: any) => item.communeId) : [],
      sorting: [{ field: "villageTitle", status: "asc" }]
    };

    this.locationService.loadVillageModalData(params, pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;

        this.villageRowData = data;

        this.villageRowData.forEach(item => { item.hasNextLevelData = false; });

        this.rowDataMap['village'] = this.villageRowData;

        this.spinner.hide();
      },

      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });
  }

  filterByLocation(level: number) {

    const parts = this.selectedLocation.split(' / ');
    this.selectedLocation = parts.slice(0, level).join(' / ');
    this.currentStep = level + 1;
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.lastPage, this.pageSize); }
}
