import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  selection = environment.endpointV1 + 'customer/selection/list';
  list = environment.endpointV1 + 'customer/list';
  create = environment.endpointV1 + 'customer/create';
  update = environment.endpointV1 + 'customer/update';
  detail = environment.endpointV1 + 'customer/detail';
  saveCustomerAddress = environment.endpointV1 + 'customer/addresses/save';
  ossFormDataSingle = `${environment.endpointV1}file-manager/form/upload/single`;

  constructor(private requestService: RequestService) { }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
  }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadDetail(params: any) {

    return this.requestService.postJSON<Api>(this.detail, { params }).pipe(map(res => { return res; }));
  }

  storeData(params: any) {

    if (params.customerId) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }

  storeCustomerAddressData(params: any) {

    if (params.customerId) {

      return this.requestService.postJSON<Api>(this.saveCustomerAddress, { params }).pipe(map(res => { return res }));
    }
  }

  uploadSingleWithFormData(formData: FormData) {

    return this.requestService.postFormData<Api>(this.ossFormDataSingle, formData).pipe(map(res => { return res; }));
  }
}
