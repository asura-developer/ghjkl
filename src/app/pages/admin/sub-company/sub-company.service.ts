import { Injectable } from '@angular/core';
import { map} from 'rxjs';
import { Api } from '../../../data/models/api.models';
import { environment } from '../../../../environments/environment';
import { RequestService } from '../../../data/services/request.service';


@Injectable({
  providedIn: 'root'
})
export class SubCompanyService {


  selection = environment.endpointV1 + 'sub-company/selection/list';
  list = environment.endpointV1 + 'sub-company/list';
  detail = environment.endpointV1 + 'admin/company/sub/detail';
  operation = environment.endpointV1 + 'admin/company/sub/operate';

  constructor(
    private requestService: RequestService
  ) { }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number) {

    // Load Data
		return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(

			map(res => { return res.payload?.data; })
		);
  }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload; }) );
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload; }) );

  }

  loadDetail(params: any){

		return this.requestService.postJSON<Api>(this.detail, {params}).pipe( map(res => { return res; }) );
  }

  storeData(params: any){

    if(params.sub_company_id){

      return this.requestService.putJSON<Api>(this.operation, {params}).pipe( map(res => { return res }) );
    }
    else{

      return this.requestService.postJSON<Api>(this.operation, {params}).pipe( map(res => { return res }) );
    }
  }
}
