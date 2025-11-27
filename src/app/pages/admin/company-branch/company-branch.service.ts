  import { Injectable } from '@angular/core';
  import { map} from 'rxjs';
  import { Api } from 'src/app/data/models/api.models';
  import { RequestService } from 'src/app/data/services/request.service';
  import { environment } from 'src/environments/environment';

  import { Observable } from 'rxjs';

  @Injectable({
    providedIn: 'root'
  })
  export class CompanyBranchService {


    loadCompanyBranchCurrency(params: any) {

      return this.requestService.postJSON<Api>(this.branchCurrency, { params }).pipe(map(res => { return res; }));
    }

    branchCurrency = environment.endpointV1 + 'branch-currency/selection/list';
    selection = environment.endpointV1 + 'branch/selection/list';
    list = environment.endpointV1 + 'branch/list';
    exportExcel = environment.endpointV1 + 'branch/report-excel/list';
    exportPdf = environment.endpointV1 + 'branch/report-pdf/list';
    create = environment.endpointV1 + 'branch/create';
    update = environment.endpointV1 + 'branch/update';
    detail = environment.endpointV1 + 'branch/detail';
    uploadSingleImage = environment.endpointV1 + 'file-manager/form/upload/single';

    constructor(private requestService: RequestService) { }

    exportBranchExcel(params: any): Observable<Blob> {
      return this.requestService.postJsonBlob(this.exportExcel, { params });
    }

    exportBranchPdf(params: any): Observable<Blob> {
      return this.requestService.postJsonBlob(this.exportPdf, { params });
    }

    loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

      // Load Data
      return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(

        map(res => { return res.payload;})
      );
    }

    loadData(params: any, pageNum: number = 1, pageSize?: number) {

      // Load Data
      return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(

        map(res => {
          return res.payload;
        })
      );
    }

    loadDetail(params: any){

      // Load Data
      return this.requestService.postJSON<Api>(this.detail, {params}).pipe(

        map(res => {

          return res;
        })
      );
    }

    storeData(params: any){

      if(params.branchId){

        return this.requestService.postJSON<Api>(this.update, { params }).pipe(

          map(res => { return res })
        );
      } else {

        return this.requestService.postJSON<Api>(this.create, { params }).pipe(

          map(res => { return res })
        );
      }
    }

    loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

      return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(

        map(res => { return res.payload?.data; })
      );
    }

    uploadSingleImageForm(form: FormData) {

      return this.requestService.postFormData<Api>(this.uploadSingleImage, form).pipe(map(res => { return res; }));
    }
  }
