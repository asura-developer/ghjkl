import {ColDef, GridApi, GridReadyEvent, ValueGetterParams} from '@ag-grid-community/core';
import {Component, HostListener, OnInit} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {CellFlagComponent} from 'src/app/components/cell-flag/cell-flag.component';
import {CellInputTextComponent} from 'src/app/components/cell-input-text/cell-input-text.component';
import {TitleLanguageService} from './title-language.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {AgGridModule} from '@ag-grid-community/angular';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ComponentsModule} from 'src/app/components/components.module';
import {OneGridModule} from "../../../one-grid/one-grid.module";

@Component({
  selector: 'app-title-language-modal',
  templateUrl: './title-language-modal.component.html',
  styleUrl: './title-language-modal.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AgGridModule,
    ComponentsModule,
    OneGridModule
  ]
})
export class TitleLanguageModalComponent implements OnInit {

  parentId: string = null;
  moduleEndpoint: string = null;
  multipleSelected: boolean = false;
  height: string = (window.innerHeight - 400) + 'px';
  search?: string;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = true;
  selected= 1;
  notAllowEdit: boolean = false;

  public defaultColDef: ColDef = {
		minWidth: 80,
		width: 120,
		editable: false,
		sortable: false,
		unSortIcon: false,
		resizable: true,
		suppressHeaderMenuButton: true,
	};

  public columnDefs: ColDef[] = [
		{
			field: 'rowNumber',
			headerName: 'Nº',
			valueGetter: (params: ValueGetterParams) => { return (params.node.rowIndex + 1); },
			cellClass: 'locked-col',
			lockPosition: 'left',
			sortable: false,
			maxWidth: 50,
		},
		{
      field: "description",
      headerName: 'Language',
      cellRendererParams: (params: ValueGetterParams) => { return {
          flag: params.data.flagIconUrl,
          description: params.data.description,
        }
      },
      cellRenderer:  CellFlagComponent
    },
		{
      field: 'title',
      headerName: 'Title',
      flex: 1,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: { placeholder: 'Enter title' },
    }
	];

  public multipleSelectColumnDefs: ColDef[] = [
		{
			field: 'rowNumber',
			headerName: 'Nº',
			valueGetter: (params: ValueGetterParams) => { return (params.node.rowIndex + 1); },
			cellClass: 'locked-col',
			lockPosition: 'left',
			sortable: false,
			maxWidth: 50,
		},
    {
      field: "description",
      headerName: 'Language',
      cellRendererParams: (params: ValueGetterParams) => { return {
          flag: params.data.flagIconUrl,
          description: params.data.description,
        };
      },
      cellRenderer:  CellFlagComponent,
    },
		{
      field: 'title',
      headerName: 'Title',
      flex: 1,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: { placeholder: 'Enter title' },
    }
	];

  public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;
  private gridApi!: GridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private titleLanguageService: TitleLanguageService,
	  private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ){ this.context = { componentParent: this }; }

  ngOnInit(): void {

      this.titleLanguageService.setModuleEndpoint(this.moduleEndpoint);
  }

  @HostListener('window:resize', ['$event'])
	onResize(event: any) {

		let grid_height = window.innerHeight - 400;

		if(grid_height <= 350){ grid_height = 350; }

		this.height =  grid_height + 'px';
	}

  onGridReady(params: GridReadyEvent<any>) {

		this.gridApi = params.api;
		this.gridApi.hideOverlay();

    if (this.multipleSelected) { this.gridApi.setGridOption('columnDefs', this.multipleSelectColumnDefs); }

		this.loadData();
	}

	onSelectionChanged(event: any) {

		this.rowDataSelected = this.gridApi.getSelectedRows();
	}

	searchKeyPressed(event: any){

		if(event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}

	resetAction(){

		this.search = null;
	}

	searchAction(){

		this.loadData();
	}

	rowActionSelected(row: any) {

		if(row.data){ this.modal.close({commodityTypeTitle: row.data}); }
	}

  rowsActionSelected() {

		if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

			this.modal.close({ languageTitles: this.rowDataSelected });
		}
	}

  onSubmit(): void {

    const data = this.prepareData();

    if (data && data.languages.length > 0) {

      this.submitted = true;

      if (!this.saveSubmitted) {

        this.spinner.show();
        this.saveSubmitted = true;

        this.titleLanguageService.storeData(data).subscribe({

          next: (res: any) => {

            this.spinner.hide();
            this.saveSubmitted = false;

            if (res.success) {

              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;

            } else {

              this.toastr.error(res.message, 'Error');
            }
          },
          error: (error: ResponseError) => {

            this.spinner.hide();
            this.saveSubmitted = false;
            this.toastr.error(error.message, 'Error');
          },
          complete: () => {

            this.spinner.hide();
            this.saveSubmitted = false;
          }
        });
      }
    }
    this.modal.close(data);
  }

  prepareData() {

    if (this.parentId && this.rowData && this.rowData.length > 0) {

      return {
        parentId: this.parentId,
        languages: this.rowData?.map(item => ({
          lang: item.lang,
          title: item.title
        }))
      };
    }
    return { parentId: this.parentId, languages: [] };
  }

  rowTextChanged(row: any) {

    if (row && row.data) {

      this.rowData[row.rowIndex].title = row.value;;
    }
  }

	params(){

		return {

			search: this.search,
      parentId: this.parentId,
		};
	}

	loadData(pageNum: number = 1, pageSize?: number){

		this.spinner.show();

		this.rowData = [];

		this.rowDataSelected = [];

		this.titleLanguageService.loadData(this.params(), pageNum, pageSize).subscribe({

			next: (res: any) => {

				const data = res && res.payload ? res.payload : [];

				this.rowData = data;

        this.rowData?.forEach(row => { row.selected = 1, row.allowedEdit = true });

				this.spinner.hide();
			},
			error: (err: ResponseError) => {

				this.spinner.hide();
			}
		});
	}
}
