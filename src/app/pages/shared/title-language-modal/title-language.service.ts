import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TitleLanguageService {

  list: string;
  save: string;

  constructor(private requestService: RequestService) { }

  setModuleEndpoint(moduleEndpoint: string) {

    this.list = `${environment.endpointV1}${moduleEndpoint}/list`;
    this.save = `${environment.endpointV1}${moduleEndpoint}/save`;
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res));
  }

  storeData(params: any) {

    return this.requestService.postJSON<Api>(this.save, { params }).pipe(map(res => res));
  }
}
