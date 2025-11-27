import { Injectable, OnDestroy } from '@angular/core';
import { Subject, Observable, Subscription } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { EventPayloadMap, EventType } from '../models/one-event-types.model';

@Injectable()
export class OneGridEventService implements OnDestroy {

  private events$ = new Subject<{ type: EventType; payload: any }>();
  private subscriptions: Subscription[] = [];

  // Dispatch event
  dispatchEvent<K extends EventType>(type: K, payload: EventPayloadMap[K]): void {

    this.events$.next({ type, payload });
  }

  // Subscribe to event
  addEventListener<K extends EventType>(type: K, handler: (payload: EventPayloadMap[K]) => void): () => void {

    const subscription = this.events$
      .pipe(filter(e => e.type === type), map(e => e.payload as EventPayloadMap[K]))
      .subscribe(handler);

    // Track subscription for bulk cleanup
    this.subscriptions.push(subscription);

    // Return an unsubscribe function
    return () => subscription.unsubscribe();
  }

  // RxJS API
  eventStream<K extends EventType>(type: K): Observable<EventPayloadMap[K]> {

    return this.events$.pipe(filter(e => e.type === type), map(e => e.payload as EventPayloadMap[K]));
  }

  /** Destroy all active event listeners */
  public destroyAllListeners(): void {

    this.subscriptions.forEach(sub => sub.unsubscribe());

    this.subscriptions = [];
  }

  ngOnDestroy(): void {

    this.destroyAllListeners();

    this.events$.complete();
  }
}
