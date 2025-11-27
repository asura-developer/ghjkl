import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyCurrencyService {

  selection = environment.endpointV1 + 'company-currency/selection/list';

  constructor(private requestService: RequestService) { }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => {
      return res.payload;
    }));

  }

  loadTypeaheadData(params: any, pageNum: number = 1, number: number) {

		return this.requestService.postJSON<Api>(this.selection + '?pageNum=' + pageNum, {params}).pipe(map(res => { return res.payload?.data; }));
  }
}
