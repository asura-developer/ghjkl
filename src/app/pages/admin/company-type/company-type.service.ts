import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyTypeService {

  selection = environment.endpointV1 + 'company-type/selection/list';

  constructor(
    private requestService: RequestService
  ) { }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    // Load Data
    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(

      map(res => { return res.payload;})
    );
  }

}
