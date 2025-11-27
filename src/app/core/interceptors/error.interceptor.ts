import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { SharedPreference } from '../storages/shared-preference';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from '../helpers/response-error';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

    constructor(private router: Router, private toastr: ToastrService) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        return next.handle(request).pipe(
            
        catchError(err => {

            const status = err?.status ?? null;

            const error = err?.error ?? null;

            switch(status) {

                case 0:
                    return throwError(() => new ResponseError(status, { message: "Network connection failed." }));

                case 400:
                    return throwError(() => new ResponseError(err?.status, error));

                case 401:
                    SharedPreference.clear();
                    this.router.navigate(['/login']);
                    return throwError(() => new ResponseError(err?.status, error));

                case 403:
                    return throwError(() => new ResponseError(err?.status, error));

                case 404:
                    return throwError(() => new ResponseError(err?.status, error));

                case 405:
                    return throwError(() => new ResponseError(err?.status, error));

                case 500:
                    this.toastr.error("Something went wrong!", "Error");
                    return;

                case 502:
                    this.toastr.error("Bad Gateway!", "Error");
                    return;

                case 503:
                    this.toastr.error("Service Unavailable!", "Error");
                    return;

                case 504:
                    this.toastr.error("Gateway Timeout!", "Error");
                    return;
        
                default:
                    return throwError(() => new ResponseError(err?.status, error));
            }
        }));
    }
}
