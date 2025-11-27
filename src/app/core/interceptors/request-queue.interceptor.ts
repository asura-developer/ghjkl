import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { finalize, Observable } from "rxjs";

@Injectable()
export class RequestQueueInterceptor implements HttpInterceptor {

  private pendingRequests: Set<string> = new Set();

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const url = req.url;

    if (this.pendingRequests.has(url)) {

      return new Observable<HttpEvent<any>>();
    }

    this.pendingRequests.add(url);

    return next.handle(req).pipe(finalize(() => this.pendingRequests.delete(url)));
  }
}