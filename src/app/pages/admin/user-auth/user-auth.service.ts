import { Injectable } from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {Api} from "../../../data/models/api.models";
import {map, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class UserAuthService {

  selection = environment.endpointV1 + 'user-auth/selection/list';

  constructor(private requestService: RequestService) { }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${pageSize ? '&pageSize=' + pageSize : ''}`, { params }).pipe(map(res => {
      return res.payload;
    }));

  }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
  }

}
