import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { CompanyService } from '../company.service';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CompanyTypeModalComponent } from '../../company-type/company-type-modal/company-type-modal.component';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-company-detail',
  templateUrl: './company-detail.component.html',
  styleUrls: ['./company-detail.component.scss']
})
export class CompanyDetailComponent {

  @ViewChild('f') f: FormGroupDirective;

  operationStatus?: number;
  mainData?: any;
  companyData?: any;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  company_id?: string;
  company_type?: any = {};
  company_code?: string;
  company_title?: string;

  active_at?: any;
  expire_at?: any;
  enable_status: boolean;

  constructor(
    private companyService: CompanyService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ){ this.mainData = this; }

  ngOnInit(): void {

    if(this.mainData && this.mainData.data){ // OPERATION

      if(this.mainData.data.company_id ?? null){ // LOAD DETAIL

        //
        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.company_id ?? null);
      }
    }
    else{ // NEW

      //
      this.operationStatus = 1;

      this.allowedEdit  = true;
      this.notAllowEdit  = true;
    }
  }

  selectCompanyType() {

    const modalRef = this.modalService.open(CompanyTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl'});

    modalRef.result.then((result) =>
      {
        let company_type = result.company_type;

        if(company_type && this.company_type.company_type_id != company_type.company_type_id){

          this.company_type = company_type ?? {};
        }
      },
      () => { }
    );
  }

  newAction(event:any){

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.company());
	}

  saveAction(event:any): void{

    this.onSubmit();
  }

  unlockAction(event:any): void{

    if(event.update){

      this.allowedEdit  = true;
      this.notAllowEdit  = false;
    }
    else{

      this.allowedEdit  = false;
      this.notAllowEdit  = false;

      this.passData(this.companyData);
    }
  }

  params() {

    return {
      company_id: this.company_id,
      company_type_id: this.company_type.company_type_id,
      company_code: this.company_code,
      company_title: this.company_title,
      active_at: this.active_at ? this.active_at : null,
      expire_at: this.expire_at ? this.expire_at : null,
      enable_status: this.enable_status,
    };
  }

  onSubmit(): void  {

    this.submitted = true;
    if(!this.f.form.valid) {
      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }

    if(!this.saveSubmitted){

      this.spinner.show();
      this.saveSubmitted = true;

      this.companyService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if(res.success ?? false){
            this.toastr.success(res.error.message, 'Operation');

            this.allowedEdit  = false;
            this.notAllowEdit  = false;
            this.saved = true;

            this.loadDetail(res.payload.company_id ?? null, this.operationStatus);
          }
          else{

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  loadDetail(company_id, status: number = 0){

    if(company_id){

      this.spinner.show();

      this.companyService.loadDetail({company_id}).subscribe({

        next: (res: any) => {

          if(res.success ?? false){

            this.companyData = res;
            this.passData(this.companyData);

            if(status == 1 && this.company_code){

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-COMPANY', this.tabMenuService.company(this.company_id, this.company_code, this.companyData));
            }
          }

          this.spinner.hide();
        },
        error: (err: ResponseError) => {

          this.spinner.hide();
        }
      });
    }
  }

  passData(res: any){

    this.company_id = res.payload.company_id ?? null;
    this.company_type = res.payload.company_type ?? {};
    this.company_code = res.payload.company_code ?? null;
    this.company_title = res.payload.company_title ?? null;

    this.active_at = res.payload.active_at ?? null;
    this.expire_at = res.payload.expire_at ?? null;
    this.enable_status = res.payload.enable_status ?? null;

    this.saved = false;
  }
}
