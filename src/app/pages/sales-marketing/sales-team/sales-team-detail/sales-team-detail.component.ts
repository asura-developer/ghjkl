import {Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';
import {UserAuthSelection} from 'src/app/data/models/user-auth.model';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {DatePipe} from '@angular/common';
import {TitleLanguageModalComponent} from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {SalesTeamService} from '../sales-team.service';
import {SalesTeam} from 'src/app/data/models/sales-team.modal';
import {SalesGroupSelection} from 'src/app/data/models/sales-group.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SalesGroupModalComponent} from '../../sales-group/sales-group-modal/sales-group-modal.component';
import {SalesGroupService} from '../../sales-group/sales-group.service';
import {SalesmanModalComponent} from '../../salesman/salesman-modal/salesman-modal.component';
import {ConfirmationModalComponent} from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import {v4 as generateReferenceId} from 'uuid';
import {MAX_CODE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH} from 'src/app/data/models/constants/app-default-value.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {hasRequiredAuthority} from 'src/app/core/helpers/authority.helper';
import {OneColumnDef, OneGridApi, OneGridReadyEvent, OneRowNode, ValidationRules} from "../../../../one-grid";

@Component({
  selector: 'app-sales-team-detail',
  templateUrl: './sales-team-detail.component.html',
  styleUrl: './sales-team-detail.component.scss'
})
export class SalesTeamDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  gridSalesmanTeamApi: OneGridApi<any>;
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  salesTeamData?: SalesTeam;
  maxCodeLength = MAX_CODE_LENGTH
  maxTitleLength = MAX_TITLE_LENGTH
  maxUrlLength = MAX_URL_LENGTH
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  allowedAssignMember: boolean = false;
  allowedDeleteMember: boolean = false;

  salesTeamId?: string;
  salesTeamCode?: string;
  salesTeamTitle?: string;
  salesmanTeamFilterStatus: null | 0 | 1 = 1;

  salesGroup: SalesGroupSelection;
  salesGroupId: string;

  salesmanTeamData: any[] = [];
  rowSalesmanTeamData: any[] = [];
  tempSalesReference: any[] = [];

  salesmanExistingTeam: any [] = [];
  salesGroupTypeaheadSearching =  false;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;
  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private salesTeamService: SalesTeamService,
    private salesGroupService: SalesGroupService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService
  ){
    this.mainData = this;
    this.context = { componentParent: this };
  }


  ngOnInit(): void {

    this.gridFixedSize();

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.salesTeamId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.salesTeamId ?? null);
      }
    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;
    }
    this.allowedAssignMember = hasRequiredAuthority(["SAVSTM", "CRTSTM"]);

    this.allowedDeleteMember = hasRequiredAuthority(["DELSTM"]);
  }

  @HostListener('window:resize', ['$event'])
	onResize(event: any) { this.gridFixedSize() }

	gridFixedSize(){

		let grid_height = window.innerHeight - 406 - 48;
		if(grid_height <= 350){ grid_height = 350; }
		this.height = grid_height + 'px';
	}

  protected defaultColumnDef: OneColumnDef<any> = {
    sortable: false,
    editable: false,
    updatable:true,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnSalesmanTeamDefs: OneColumnDef[] = [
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
      cellRendererParams: { deleteButtonStatus: 1 },
    },
    {
			field: "salesman.accountNumber",
			headerName: 'Account Nº',
      sortable: false,
      maxWidth: 100,
      minWidth: 100,
		},
    {
      field: 'salesman.userAuth.fullName',
      headerName: 'Full Name',
      sortable: false,
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: "salesReferenceId",
      headerName: 'Sales Reference',
      editable: true,
      updatable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { placeholder: 'Enter sales reference', },
      maxWidth: 150,
      minWidth: 150,
    },
    {
      field: "enableStatus",
      headerName: 'Status',
      minWidth: 240,
      maxWidth: 240,
      editable: true,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Section title',


      }
    }
  ];

  onSalesmanTeamFilterChanged(value: null | 0 | 1) {

    this.salesmanTeamFilterStatus = value;

    if (value === 1) {

      this.rowSalesmanTeamData = this.salesmanTeamData.filter(item => item.enableStatus === 1);

    } else if (value === 0) {

      this.rowSalesmanTeamData = this.salesmanTeamData.filter(item => item.enableStatus === 0);

    } else {

      this.rowSalesmanTeamData = this.salesmanTeamData;
    }

  }

  onSalesmanTeamsGridReady(params: OneGridReadyEvent<any>): void {

    this.gridSalesmanTeamApi = params.api;
  }

  updateSalesmanTeamsGrid(){


    if (this.rowSalesmanTeamData && this.rowSalesmanTeamData.length > 0) {

      this.rowSalesmanTeamData.forEach((item) => {

        item.f = this.f;
        item.selected = item?.salesmanTeamId ? 0 : 1;
        item.submitted = this.submitted;
        item.allowedEdit = this.allowedEdit;
        item.notAllowEdit = this.notAllowEdit;
        item.allowedDelete = item.salesmanTeamId ? false : true;
      });
    }


    this.updatedSalesmanTeamGridRenderer();
  }

  updatedSalesmanTeamGridRenderer() {

    this.gridSalesmanTeamApi.setRowData(this.rowSalesmanTeamData);

    this.gridSalesmanTeamApi.forEachNode((rowNode: OneRowNode) => {

      rowNode.data.submitted = this.submitted;
      rowNode.data.allowedEdit = this.allowedEdit;
      rowNode.data.notAllowEdit = this.notAllowEdit;
      rowNode.data.allowedDelete = rowNode.data.salesmanTeamId ? false : true;
    });

  }
  // #endregion Grid Events

  // #region salesGroup
  resetSalesGroupSelection() {

    this.salesGroup = {};
    this.salesGroupId = null;
    this.selectItemSalesGroupChanged(null);
  }

  typeaheadSetSalesGroup: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.salesGroupTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.salesGroupTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.salesGroupService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.salesGroupTypeaheadSearching = false),
  );

  selectItemSalesGroupChanged(result: any) {

    const selectedSalesGroup: SalesGroupSelection = result?.item;

    this.setSalesGroup(selectedSalesGroup ?? {});
    this.salesGroupId = selectedSalesGroup && selectedSalesGroup.salesGroupId ? selectedSalesGroup.salesGroupId : undefined;
  }

  focusoutSalesGroup() { this.refillSalesGroup(); }

  refillSalesGroup() {

    let companySystemModule = this.salesGroup ?? {};
    this.salesGroup = {};

    setTimeout(() => { this.salesGroup = companySystemModule; });
  }

  buttonSelectSalesGroupClicked() {

    const modalRef = this.modalService.open(SalesGroupModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.excludeIds = this.salesGroupId ? [this.salesGroupId] : null;
    modalRef.result.then((result) => {

      let salesGroup: SalesGroupSelection = result?.salesGroup ?? null;

      if (salesGroup && salesGroup?.salesGroupId) {

        this.setSalesGroup(salesGroup);
        this.salesGroupId = salesGroup?.salesGroupId;
      }
    }, () => {});
  }

  setSalesGroup(salesGroup: SalesGroupSelection){

    salesGroup && this.salesGroup?.salesGroupId != salesGroup?.salesGroupId ? this.salesGroup = salesGroup ?? {} : this.refillSalesGroup();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion salesGroup

  navItemIndexChanged(event: any) {}

  //#region ACTION
  addSalesmanMemberAction() {

    if (!this.allowedAssignMember) return;

    const modalRef = this.modalService.open(SalesmanModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.showTeamStatus = 1;
    modalRef.componentInstance.excludeSalesmanIds = (this.rowSalesmanTeamData || []).map(rowData => rowData.salesman.salesmanId);

    modalRef.result.then(result => {

      if (result?.salesmen?.length) {

        result.salesmen.forEach(salesman => {

          this.trackExistingSalesTeam(salesman.salesTeam);

          const tempSalesReference = this.tempSalesReference.find(item => item.salesman.salesmanId === salesman.salesmanId);

          if (tempSalesReference) {

            this.rowSalesmanTeamData.push({

              ...tempSalesReference,
              salesman,
              enableStatus: 0,
            });

            this.tempSalesReference.splice(this.tempSalesReference.indexOf(tempSalesReference), 1);

          } else {

            this.salesmanTeamData.push({

              referenceId: generateReferenceId(),
              salesReferenceId: null,
              salesman,
              salesmanTeamId: null,
              enableStatus: 1
            });

            this.onSalesmanTeamFilterChanged(null);
          }
        });

        this.updateSalesmanTeamsGrid();
      }
    });
  }


  trackExistingSalesTeam(salesTeam: { salesTeamId: string }): void {

    if (!salesTeam || salesTeam.salesTeamId === this.salesTeamId) {
      return;
    }

    const isNewTeam = !this.salesmanExistingTeam.some(
      existingTeam => existingTeam.salesTeamId === salesTeam.salesTeamId
    );

    if (isNewTeam) {
      this.salesmanExistingTeam.push(salesTeam);
    }
  }

  rowOptionSelectionChanged(row: any) {

    const field = row.field ?? null;

    const salesmanTeam = this.salesmanTeamData.find(item => item.referenceId === row.data?.referenceId);


    if (field === 'enableStatus' && salesmanTeam) {

      salesmanTeam.enableStatus = Number.parseInt(row.value) ?? 0;
    }
  }

  rowTextChanged(row: any) {

    const field = row.field ?? null;

    const salesmanTeam = this.salesmanTeamData.find(item => item.referenceId === row.data?.referenceId);


    if (field === 'salesReferenceId' && salesmanTeam) {

      salesmanTeam.salesReferenceId = row.value ?? null;
    }
  }

  rowActionDeleted(row: any) {

    const { referenceId, salesmanTeamId } = row?.data;

    if (row && row.rowIndex >= 0 && !salesmanTeamId) {

      if(this.salesmanTeamData && this.salesmanTeamData.length > 0) {

        this.salesmanTeamData = this.salesmanTeamData?.filter(item => item.referenceId !== referenceId) ?? [];

        this.onSalesmanTeamFilterChanged(this.salesmanTeamFilterStatus);
      }
    }
  }

  addTitleLanguageSalesTeamTitleAction() {

    if (!this.salesTeamId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.salesTeamId;
    modalRef.componentInstance.moduleEndpoint = 'sales-team/sales-team-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSLT"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesTeam());
	}

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVSLT"])) return;

    if (this.salesmanExistingTeam && this.salesmanExistingTeam.length > 0) {

      const modalRef = this.modalService.open(ConfirmationModalComponent);
      modalRef.componentInstance.title = 'Information';
      modalRef.componentInstance.message = 'Some members are already in other teams. Are you sure you want to continue?';
      modalRef.componentInstance.confirmButtonText = 'Continue';
      modalRef.componentInstance.cancelButtonText = 'Cancel';

      modalRef.result.then((result) => {

        if (result === 'yes') {

          this.onSubmit();
        }

      }, () => {});

    } else {

      this.onSubmit();
    }
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLSLT"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

      this.updateSalesmanTeamsGrid();

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.salesTeamData);
    }
  }
  //#endregion ACTION

  getSalesmanTeam(): any[] {

    let salesmanTeams = [];

    if(this.rowSalesmanTeamData && this.rowSalesmanTeamData.length > 0){

      salesmanTeams = this.salesmanTeamData.map(row => ({

        salesmanTeamId: row.salesmanTeamId ?? null,
        salesmanId: row.salesman.salesmanId ?? null,
        salesReferenceId: row.salesReferenceId ?? null,
        enableStatus: row.enableStatus ?? 0,
      })) ?? [];
    }

    return salesmanTeams;
  }

  params() {

    return {

      salesTeamId: this.salesTeamId,
      salesTeamCode: this.salesTeamCode,
      salesTeamTitle: this.salesTeamTitle,
      salesGroupId: this.salesGroup.salesGroupId ?? null,
      salesmanTeams: this.getSalesmanTeam(),
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss'),
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss'),
      enableStatus: this.enableStatus ? 1 : 0,
    }
  }

  onSubmit(): void {

    this.submitted = true;
    this.updatedSalesmanTeamGridRenderer();

    if (!this.f.form.valid) {

      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;
      this.salesTeamService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;
            this.salesmanExistingTeam = [];

            this.loadDetail(res.payload.salesTeamId ?? null, this.operationStatus);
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

  loadDetail(salesTeamId: string, status: number = 0) {

    if (salesTeamId) {

      this.spinner.show();

      this.salesTeamService.loadDetail({ salesTeamId }).subscribe({

        next: (res: any) => {

          if ((res.success  && res.payload) ?? false) {

            this.salesTeamData = res.payload;

            this.passData(this.salesTeamData);

            this.updatedSalesmanTeamGridRenderer();

            if (status == 1 && this.salesTeamCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SALES-TEAM', this.tabMenuService.salesTeam(this.salesGroupId, this.salesTeamTitle ?? this.salesTeamCode, this.salesTeamData));
            }
          }

          this.spinner.hide();

        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation fail');
          this.spinner.hide();
        }
      });
    }
  }

  passData(res: any) {

    this.salesTeamId = res.salesTeamId;
    this.salesTeamCode = res.salesTeamCode;
    this.salesTeamTitle = res.salesTeamTitle;
    this.salesGroup = res.salesGroup;

    this.enableStatus = res.enableStatus == 1? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.salesmanTeamData = res.salesmanTeams?.map(rowData => ({
      ...rowData,
      referenceId: generateReferenceId(),
      enableStatus: rowData.enableStatus ?? 0,
      selected: rowData.salesmanTeamId ? 0 : 1,
      f: this.f,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      allowedDelete: rowData.salesmanTeamId ? false : true
    })) ?? [];

    this.rowSalesmanTeamData = this.salesmanTeamData;
    this.tempSalesReference = [];

    this.saved = false;
  }


  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }
}
