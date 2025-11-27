import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FileService {

  private uploadBase64Url = `${environment.endpointV1}file-manager/base64/upload/single`;
  private uploadSingleUrl = `${environment.endpointV1}file-manager/form/upload/single`;
  private uploadMultipleUrl = `${environment.endpointV1}file-manager/form/upload/multiple`;

  constructor(private requestService: RequestService) { }

  uploadSingleBase64(params: any) {

    return this.requestService.postBase64<Api>(this.uploadBase64Url, { params }).pipe(map(res => res));
  }

  uploadSingle(form: FormData) {

    return this.requestService.postFormData<Api>(this.uploadSingleUrl, form).pipe(map(res => res));
  }

  uploadMultiple(form: FormData) {

    return this.requestService.postFormData<Api>(this.uploadMultipleUrl, form).pipe(map(res => res));
  }
}
