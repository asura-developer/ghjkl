import { formatDate } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormGroupDirective, NgForm, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
// import { Interface } from 'readline';
// import { SideBarMenu } from 'src/app/data/models/sidebar-menu.model';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { CompanyModalComponent } from '../../company/company-modal/company-modal.component';
import { SubCompanyService } from '../sub-company.service';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-sub-company-detail',
  templateUrl: './sub-company-detail.component.html',
  styleUrls: ['./sub-company-detail.component.scss']
})

export class SubCompanyDetailComponent implements OnInit{

  @ViewChild('f') f: FormGroupDirective;

  operationStatus?: number;
  mainData?: any;
  subCompanyData?: any;
 submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  company?: any = {};
  sub_company_id?: string;
  sub_company_code?: string;
  sub_company_title?: string;

  active_at?: any;
  expire_at?: any;
  enable_status: boolean;

  constructor(
    private subCompanyService: SubCompanyService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ){ this.mainData = this; }

  ngOnInit(): void {

    if(this.mainData && this.mainData.data){ // OPERATION

      if(this.mainData.data.sub_company_id ?? null){ // LOAD DETAIL

        //
        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.sub_company_id ?? null);
      }
    }
    else{ // NEW

      //
      this.operationStatus = 1;

      this.allowedEdit  = true;
      this.notAllowEdit  = true;
    }
  }

  selectCompany() {

    const modalRef = this.modalService.open(CompanyModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl'});

    modalRef.result.then((result) =>
      {
        let company = result.company;

        if(company && this.company.company_id != company.company_id){

          this.company = company ?? {};
        }
      },
      () => { }
    );
  }

  newAction(event:any){

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.subCompany());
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

      this.passData(this.subCompanyData);
    }
  }

  params() {

    return {
      company_id: this.company.company_id ?? null,
      sub_company_id: this.sub_company_id,
      sub_company_code: this.sub_company_code,
      sub_company_title: this.sub_company_title,
      active_at: this.active_at ? this.active_at.replace("T", " ") : null,
      expire_at: this.expire_at ? this.expire_at.replace("T", " ") : null,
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

      this.subCompanyService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if(res.success ?? false){
            this.toastr.success(res.error.message, 'Operation');

            this.allowedEdit  = false;
            this.notAllowEdit  = false;
            this.saved = true;

            this.loadDetail(res.payload.sub_company_id ?? null, this.operationStatus);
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

  loadDetail(sub_company_id, status: number = 0){

    if(sub_company_id){

      this.spinner.show();

      this.subCompanyService.loadDetail({sub_company_id}).subscribe({

        next: (res: any) => {

          if(res.success ?? false){

            this.subCompanyData = res;
            this.passData(this.subCompanyData);

            if(status == 1 && this.sub_company_code){

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SUB-COMPANY', this.tabMenuService.subCompany(this.sub_company_id, this.sub_company_code, this.subCompanyData));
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

    this.company = res.payload?.company ?? {};

    this.sub_company_id = res.payload?.sub_company_id ?? null;
    this.sub_company_code = res.payload?.sub_company_code ?? null;
    this.sub_company_title = res.payload?.sub_company_title ?? null;

    this.active_at = res.payload?.active_at ?? null;
    this.expire_at = res.payload?.expire_at ?? null;

    this.enable_status = res.payload?.enable_status ?? null;

    this.saved = false;
  }
}
