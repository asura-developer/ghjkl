import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LockScreenModalComponent } from 'src/app/pages/account/lock-screen-modal/lock-screen-modal.component';
import { Router } from '@angular/router';
import { v4 as generateId } from 'uuid';

@Injectable({
  providedIn: 'root'
})
export class LockScreenService implements OnDestroy {
  
  private channel: BroadcastChannel;
  private messageSubject = new Subject<any>();
  private tabId: string = generateId();
  private lastActiveTabId: string | null = null;
  private blockedEventListeners: string[] = ['click', 'dbclick', 'keydown', 'mousemove', 'mousedown', 'wheel', 'touchstart', 'touchmove', 'touchend'];
  private eventActivityListeners: string[] = ['mousemove', 'keydown', 'scroll', 'touchstart'];
  private inactivityTimeout: any;
  private lockTimeout: number = 15 * 60 * 1000; // 15 minutes
  private modalRef: NgbModalRef | null = null;
  private boundResetTimer: () => void;
  private boundBlockEvents: (event: Event) => void;
  isLocked = new BehaviorSubject<boolean>(false);

  constructor(private modalService: NgbModal, private router: Router, private ngZone: NgZone) {

    this.initializeLockScreen();

    this.channel = new BroadcastChannel('fwf-logistics-channel');

    this.channel.onmessage = (event: any) => {

      this.messageSubject.next(event.data);

      switch(event.data.type) {

        case 'resettimer':

          if (!SharedPreference.isAuthenticated()) {

            this.ngZone.run(() => {

              SharedPreference.clear();

              this.router.navigate(['/login']);
            });
          }
          
          this.resetTimer();
          break;

        case 'visibilitychange':

          this.resetTimer();

          this.lastActiveTabId = event.data.tabId ?? this.tabId;
          break;

        case 'locked':

          if (!SharedPreference.isAuthenticated()) return;

          this.lockScreen();
          break;

        case 'unlocked':

          this.unlockScreen();
          break;

        case 'reload':

          this.ngZone.run(() => {

            let currentUrl = this.router.url;

            this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
  
              this.router.navigate([currentUrl]);
            });
          });
          break;

        default:
          break;
      }
    }

    this.checkActiveTab();

    window.addEventListener('visibilitychange', () => this.checkActiveTab());
  }

  initializeLockScreen() { 

    this.boundResetTimer = this.debounce(() => { this.resetTimer(); }, 500);

    this.boundBlockEvents = this.blockEvents.bind(this);

    this.checkLockedState();

    this.startActivityListener();
  }

  /** Check if the screen was locked in previous session */
  checkLockedState(): boolean {

    if (SharedPreference.getIsLocked() && SharedPreference.isAuthenticated()) {

      this.lockScreen();

      return true;

    } else {

      this.unlockScreen();
      
      return false;
    }
  }

  sendMessage(message: { type: string; data?: any }): void {

    if (message && typeof message.type === 'string' && this.channel) {

      this.channel.postMessage({ ...message, tabId: this.tabId });

    } else {

      console.warn('Invalid message format:', message);
    }
  }

  /** Reset inactivity timer */
  private resetTimer() {

    if (this.tabId === this.lastActiveTabId && this.channel) {

      this.channel.postMessage({ type: 'resettimer', tabId: this.tabId });
    }
    
    clearTimeout(this.inactivityTimeout);

    this.inactivityTimeout = setTimeout(() => SharedPreference.isAuthenticated() ? this.lockScreen() : this.unlockScreen(), this.lockTimeout);
  }

  /** Start activity listener to detect user interactions */
  startActivityListener() {

    this.resetTimer();

    this.eventActivityListeners.forEach(event => document.addEventListener(event, () => { this.boundResetTimer(); }));
  }

  /** Lock screen to prevent interactions from user */
  lockScreen() {

    if (this.tabId === this.lastActiveTabId && this.channel) {

      this.channel.postMessage({ type: 'locked', tabId: this.tabId });
    }
    
    this.isLocked.next(true);

    SharedPreference.setIsLocked(true);
    
    this.blockedEventListeners.forEach(event => document.addEventListener(event, this.boundBlockEvents , true));
    
    if (this.modalRef === null) {
      
      this.modalRef = this.modalService.open(LockScreenModalComponent, { windowClass: 'modal-holder', centered: true, backdrop: 'static',  keyboard: false, size: 'sm' });
      
      this.modalRef.result.finally(() => {
        
        this.modalRef = null;
        
        this.unlockScreen();
      });
    }
  }
  
  /** Unlock the screen to allow interactions from user */
  unlockScreen() {

    if (this.tabId === this.lastActiveTabId && this.channel) {

      this.channel.postMessage({ type: 'unlocked', tabId: this.tabId });
    }

    this.isLocked.next(false);
    
    SharedPreference.setIsLocked(false);

    this.blockedEventListeners.forEach(event => document.removeEventListener(event, this.boundBlockEvents, true));

    clearTimeout(this.inactivityTimeout);

    if (this.modalRef !== null) {

      this.modalRef.close(0);

      this.modalRef = null;
    }
  }

  /** Block restricted events when screen is locked */
  private blockEvents(event: Event) {

    const lockScreenModal = document.querySelector('#lock-screen-modal');

    if (!lockScreenModal || !lockScreenModal.contains(event.target as Node)) {

      if (SharedPreference.getIsLocked()) {

        event.stopPropagation();
        event.preventDefault();
      }
    }
  }

  /** Reducing the number of function executions */
  private debounce(func: Function, delay: number) {

    let timer: any;

    return (...args: any[]) => {

      clearTimeout(timer);
      
      timer = setTimeout(() => func(...args), delay);
    };
  }

  /** Check visible state and push message to other tabs */
  private checkActiveTab() {

    if (document.visibilityState === 'visible') {

      this.lastActiveTabId = this.tabId;

      this.channel.postMessage({ type: 'visibilitychange', tabId: this.tabId });
    }
  }

  /** Close channel and remove event listener */
  ngOnDestroy(): void {

    this.channel.close();

    window.removeEventListener('visibilitychange', () => this.checkActiveTab());
  }
}
