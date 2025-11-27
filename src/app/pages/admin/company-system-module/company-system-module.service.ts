import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanySystemModuleService {

  selection = environment.endpointV1 + 'company-system-module/selection/list';
  list = environment.endpointV1 + 'company-system-module/list';

  constructor(
    private requestService: RequestService
  ) { }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
  }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
  }
}
