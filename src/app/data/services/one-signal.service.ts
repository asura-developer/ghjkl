// import {Injectable} from '@angular/core';
// // import {OneSignal} from 'onesignal-ngx';
// import {SharedPreference} from 'src/app/core/storages/shared-preference';
// import {environment} from 'src/environments/environment';
// import {v4 as uuidv4} from 'uuid';
// import {OneSignalInfo} from "../models/one-signal.model";

// @Injectable({ providedIn: 'root' })
// export class OneSignalService {

//   private oneSignalInfo: OneSignalInfo | null = null;

//   // constructor(private oneSignal: OneSignal) {
//   //   this.oneSignalInfo = SharedPreference.getOneSignalInfo();
//   // }

//   async initialize(): Promise<void> {
//     if (!environment.onesignal?.appId) return;

//     try {
//       const data = await this.initOneSignal();

//       // console.log("Debug OneSignal data", data);

//       const externalId = this.getOrCreateExternalId();
//       await this.loginUser(externalId);

//       await this.ensureOptIn();

//       const info = this.getPushInfo();

//       // console.log("Debug info", info);

//       if (info.onesignalId && info.optedIn) {
//         this.oneSignalInfo = info;
//         SharedPreference.setOneSignalInfo(info);
//       }
//     } catch (err) {
//       console.error('[OneSignal] Initialization failed:', err);
//     }
//   }

//   async logout(): Promise<void> {
//     try {
//       await this.oneSignal.logout();
//     } catch (err) {
//       console.warn('[OneSignal] Logout error:', err);
//     }

//     this.oneSignalInfo = null;
//     SharedPreference.removeOneSignalInfo();
//   }

//   private async initOneSignal(): Promise<void> {
//     await this.oneSignal.init({
//       appId: environment.onesignal.appId,
//       allowLocalhostAsSecureOrigin: true, // Remove for production
//     });
//   }

//   private async loginUser(externalId: string): Promise<void> {
//     await this.oneSignal.login(externalId);
//   }

//   private async ensureOptIn(): Promise<void> {
//     const push = this.oneSignal.User?.PushSubscription;
//     if (push && !push.optedIn) {
//       try {
//         await push.optIn();
//       } catch (err) {
//         console.warn('[OneSignal] Opt-in failed:', err);
//       }
//     }
//   }

//   private getPushInfo(): OneSignalInfo {
//     const user = this.oneSignal.User;
//     // console.log("Debug user", user);
//     const push = user?.PushSubscription;

//     // console.log("Debug user", user);

//     // console.log("one signal user", this.oneSignal.User.PushSubscription);

//     return {
//       onesignalId: user?.onesignalId ?? null,
//       subscriptionId: push?.id ?? null,
//       token: push?.token ?? null,
//       optedIn: push?.optedIn ?? false,
//       externalId: user?.externalId ?? null,
//     };

//   }

//   private getOrCreateExternalId(): string {
//     const existing = this.oneSignalInfo;
//     if (existing?.externalId) return existing.externalId;

//     const newId = uuidv4();
//     const newInfo: OneSignalInfo = {
//       onesignalId: null,
//       subscriptionId: null,
//       token: null,
//       optedIn: false,
//       externalId: newId,
//     };

//     this.oneSignalInfo = newInfo;
//     SharedPreference.setOneSignalInfo(newInfo);

//     return newId;
//   }

//   async syncPushInfo(): Promise<void> {
//     try {
//       const info = this.getPushInfo();
//       this.oneSignalInfo = info;
//       SharedPreference.setOneSignalInfo(info);
//     } catch (err) {
//       console.warn('[OneSignal] Sync failed:', err);
//     }
//   }

//   getOneSignalInfo(): OneSignalInfo | null {
//     return this.oneSignalInfo;
//   }

//   isOptedIn(): boolean {
//     return this.oneSignalInfo?.optedIn ?? false;
//   }

//   getExternalId(): string | null {
//     return this.oneSignalInfo?.externalId ?? null;
//   }

// }
