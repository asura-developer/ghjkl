import {Injectable} from "@angular/core";
import {Observable, Subject} from "rxjs";
import {filter, map} from "rxjs/operators";

export interface CropEvent {
  type: string;
  payload?: any;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class CropEventBus {
  private eventSubject = new Subject<CropEvent>();

  emit(type: string, payload?: any): void {
    this.eventSubject.next({
      type,
      payload,
      timestamp: new Date()
    });
  }

  on<T = any>(eventType: string): Observable<T> {
    return this.eventSubject.pipe(
      filter(event => event.type === eventType),
      map(event => event.payload as T)
    );
  }

  onAny(): Observable<CropEvent> {
    return this.eventSubject.asObservable();
  }
}
