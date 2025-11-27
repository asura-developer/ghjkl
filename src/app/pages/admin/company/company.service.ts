import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {

  selection = environment.endpointV1 + 'admin/company/selection/list';
  list = environment.endpointV1 + 'admin/company/list';
  detail = environment.endpointV1 + 'admin/company/detail';
  operation = environment.endpointV1 + 'admin/company/operate';

  constructor(
    private requestService: RequestService
  ) {}


  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; })
		);
  }

  loadData(params: any, page: number = 1) {

    // Load Data
		return this.requestService.postJSON<Api>(this.list + '?page=' + page, {params}).pipe(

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

    if(params.company_id){

      return this.requestService.putJSON<Api>(this.operation, {params}).pipe( map(res => { return res }) );
    }
    else{

      return this.requestService.postJSON<Api>(this.operation, {params}).pipe( map(res => { return res }) );
    }
  }
}
