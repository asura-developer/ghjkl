import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { RequestParam } from '../interfaces/request-param';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor() { }

  postJSON<T>(endPoint: string, request: RequestParam) {
    // this.clean(request.data);
    // if (request.is_loading) {
    //   this.loadingService.setLoading(url, true);
    // }
    const headers = this.requestHeader();
    // headers.append('Content-Type', 'application/json');
    // return this.http.post<BaseResponse>(url, request.data, { headers }).pipe(
    //   map(res => this.handleResponse<T>(url, res, request.is_loading)),
    //   catchError(err => this.handleHttpError(url, err, request.is_loading, request.is_alert_error))
    // );
  }

  private handleHttpError(url: string, error: HttpErrorResponse, is_loading?: boolean, is_alert_error?: boolean) {
    // if (is_loading) {
    //   this.loadingService.setLoading(url, false);
    // }
    // if (
    //   error.status === APIResponseCodeEnum.user_error ||
    //   error.status === APIResponseCodeEnum.already_exist ||
    //   error.status === APIResponseCodeEnum.not_found
    // ) {
    //   return throwError(() => error);
    // } else if (error.status === APIResponseCodeEnum.unauthorized) {
    //   // If status 401 (unauthorized), it will handle on auth interceptor, therefore there is no action on this
    //   return throwError(() => error.message);
    // } else if (error.status === APIResponseCodeEnum.server_error) {
    //   if (is_alert_error) {
    //     this.snackBar.open(error.message, '?', { duration: 3000, horizontalPosition: 'center' });
    //   }
    // }

    // return throwError(() => error.message);
  }

  private requestHeader(): HttpHeaders {
    // const token = this.localStorageService.get(LocalStorageEnum.token);
    // if (token) {
    //   return new HttpHeaders({
    //     Authorization: 'Bearer ' + token
    //   });
    // }
    return new HttpHeaders();
  }



}
