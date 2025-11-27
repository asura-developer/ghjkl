import { Injectable } from '@angular/core';
import { RequestParam } from '../interfaces/request-param';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class RequestService {

  constructor(private http: HttpClient) { }

  getJSON<T>(url: string, request: RequestParam = {}) {
    this.clean(request.params);
    return this.http.get<T>(url, { params: request.params });
  }

  postJSON<T>(url: string, request: RequestParam = {}) {
    this.clean(request.params);
    return this.http.post<T>(url, request.params);
  }

  putJSON<T>(url: string, request: RequestParam = {}) {
    this.clean(request.params);
    return this.http.put<T>(url, request.params);
  }

  postJsonBlob(url: string, request: RequestParam = {}): Observable<Blob> {
    this.clean(request.params);
    return this.http.post(url, request.params, { responseType: 'blob' });
  }

  postBase64<T>(url: string, request: RequestParam = {}) {
    this.clean(request.params);
    return this.http.post<T>(url, request.params);  
  }

  postFormData<T>(url: string, form: FormData) {
    return this.http.post<T>(url, form);
  }
  
  private clean(obj: any) {
    for (const propName in obj) {
      if (obj[propName] === null || obj[propName] === undefined) {
        delete obj[propName];
      }
    }
  }
}
