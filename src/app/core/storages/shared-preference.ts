import { User, UserAuthProfile } from "src/app/data/models/user-auth.model";
import *  as CryptoJS from 'crypto-js';
import { Auth } from "src/app/data/models/auth.models";
import { SystemFunction } from "src/app/data/models/system-function";
import { SideBarMenu } from "src/app/data/models/sidebar-menu.model";
import { ColumnState } from "@ag-grid-community/core";
import { GridColumnState, UserColumnState } from "src/app/data/models/column-state.model";
import { Theme } from "src/app/data/models/app.model";
import {OneSignalInfo} from "../../data/models/one-signal.model";

enum keys {
    auth = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-auth',
    profile = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-profile',
    funcs = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-function',
    columnState = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-column-state',
    appSideBarMenuItems = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-app-sidebar',
    adminSideBarMenuItems = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-admin-sidebar',
    salesMarketingSideBarMenuItems = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-smk-sidebar',
    miscellaneousSideBarMenuItems = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-miscellaneous-sidebar',
    theme = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-theme',
    isLocked = 'J@NcQfTjWnZr4u7x!A%D*G-KaPdSgUkX-is-locked'
}

export abstract class SharedPreference {

    private static endCode: string = 'ThWmZq4t7w!z$C&F)J@NcRfUjXn2r5u8x/A?D(G-KaPdSgVkYp3s6v9y$B&E)H@MbQeThWmZq4t7w!z%C*F-JaNdRfUjXn2r5u8x/A?D(G+KbPeShVkYp3s6v9y$B&E)';
    private static auth: Auth;
    private static profile: UserAuthProfile;
    private static columnState: UserColumnState;
    private static funcs: SystemFunction[];
    private static appSideBarMenuItems: SideBarMenu[];
    private static adminSideBarMenuItems: SideBarMenu[];
    private static miscellaneousSideBarMenuItems: SideBarMenu[];
    private static isScreenLocked: boolean;
    private static theme: Theme;

    static isBrowser(): boolean {

        return typeof window !== 'undefined';
    }

    static getTimezone(): string | null {

        return this.getAuth()?.homeBranch?.timezone ?? null;
    }

    static clear() {

        this.removeAuth();
        this.removeFunctions();
        this.removeAppSideBarMenuItems();
        this.removeAdminSideBarMenuItems();
        this.removeSalesMarketingSideBarMenuItems();
        this.removeMiscellaneousSideBarMenuItems();
        this.removeIsLocked();
    }

    static removeAuth() {

        if (SharedPreference.isBrowser()) {

            localStorage.removeItem(keys.auth)

            localStorage.removeItem(keys.profile)
        };
    }

    static isAuthenticated(): boolean {

        if (SharedPreference.isBrowser()) {

            return this.getAuth()?.accessToken === undefined || this.getAuth()?.accessToken === null ? false : true;
        }

        return false;
    }

    static getAuth(): Auth {

        if (SharedPreference.isBrowser()) {

            let decrypt = localStorage.getItem(keys.auth) ?? "";

            let auth = new Auth()

            SharedPreference.auth = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

            auth.setAuth(SharedPreference.auth);

            return auth;

        }

        return null;
    }

    static setAuth(value: Auth): void {

        if (SharedPreference.isBrowser()) localStorage.setItem(keys.auth, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeProfile() {

        if (SharedPreference.isBrowser()) localStorage.removeItem(keys.profile);
    }

    static getProfile(): UserAuthProfile {

        if (SharedPreference.isBrowser()) {

            let decrypt = localStorage.getItem(keys.profile) ?? "";

            SharedPreference.profile = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

            return SharedPreference.profile;

        }

        return null;
    }

    static setProfile(value: UserAuthProfile): void {

        if (SharedPreference.isBrowser()) localStorage.setItem(keys.profile, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static getUser(): User {

        SharedPreference.auth = this.getAuth();

        return SharedPreference.auth.account!;
    }

    static removeFunctions() {

        localStorage.removeItem(keys.funcs);
    }

    static getSystemFunctions(): SystemFunction[] {

        let decrypt = localStorage.getItem(keys.funcs) || "";

        SharedPreference.funcs = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

        return SharedPreference.funcs;
    }

    static setSystemFunctions(value: SystemFunction[]): void {

        localStorage.setItem(keys.funcs, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeAppSideBarMenuItems() {

        localStorage.removeItem(keys.appSideBarMenuItems);
    }

    static getAppSideBarMenuItems(): SideBarMenu[] {

        let decrypt = localStorage.getItem(keys.appSideBarMenuItems) || "";

        SharedPreference.appSideBarMenuItems = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

        return SharedPreference.appSideBarMenuItems;
    }

    static setAppSideBarMenuItems(value: SideBarMenu[]) {

        localStorage.setItem(keys.appSideBarMenuItems, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeAdminSideBarMenuItems() {

        localStorage.removeItem(keys.adminSideBarMenuItems);
    }

    static getAdminSideBarMenuItems(): SideBarMenu[] {

        let decrypt = localStorage.getItem(keys.adminSideBarMenuItems) || "";

        SharedPreference.adminSideBarMenuItems = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

        return SharedPreference.adminSideBarMenuItems;
    }

    static setAdminSideBarMenuItems(value: SideBarMenu[]) {

        localStorage.setItem(keys.adminSideBarMenuItems, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeSalesMarketingSideBarMenuItems() {

        localStorage.removeItem(keys.salesMarketingSideBarMenuItems);
    }

    static getSalesMarketingSideBarMenuItems(): SideBarMenu[] {

        let decrypt = localStorage.getItem(keys.salesMarketingSideBarMenuItems) || "";

        SharedPreference.miscellaneousSideBarMenuItems = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

        return SharedPreference.miscellaneousSideBarMenuItems;
    }

    static setSalesMarketingSideBarMenuItems(value: SideBarMenu[]) {

        localStorage.setItem(keys.salesMarketingSideBarMenuItems, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeMiscellaneousSideBarMenuItems() {

        localStorage.removeItem(keys.miscellaneousSideBarMenuItems);
    }

    static getMiscellaneousSideBarMenuItems(): SideBarMenu[] {

        let decrypt = localStorage.getItem(keys.miscellaneousSideBarMenuItems) || "";

        SharedPreference.miscellaneousSideBarMenuItems = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

        return SharedPreference.miscellaneousSideBarMenuItems;
    }

    static setMiscellaneousSideBarMenuItems(value: SideBarMenu[]) {

        localStorage.setItem(keys.miscellaneousSideBarMenuItems, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeColumnsState(gridApiName: string) {

        if (SharedPreference.isBrowser()) {

            const columnState: UserColumnState | null = this.getUserColumnState();

            if (columnState && columnState.userAuthId) {

                const stateIndex = columnState.state?.findIndex(item => item.gridApiName === gridApiName);

                if (stateIndex !== undefined && stateIndex >= 0) columnState.state.splice(stateIndex, 1);

                localStorage.setItem(keys.columnState, this.encrypt(JSON.stringify(Object.assign(columnState))));
            }
        }
    }

    static removeAllColumnState() {

        if (SharedPreference.isBrowser()) localStorage.removeItem(keys.columnState);
    }

    static getColumnState(gridApiName: string): ColumnState[] {

        if (SharedPreference.isBrowser()) {

            const columnState: UserColumnState | null = this.getUserColumnState();

            if (columnState && columnState.userAuthId) {

                const gridState = columnState.state?.find(item => item.gridApiName === gridApiName);

                return gridState?.columnState;
            }

            return [];
        }

        return [];
    }

    static setColumnState(gridApiName: string, value: ColumnState[]) {

        if (SharedPreference.isBrowser()) {

            const userAuthId = SharedPreference.getUser().userAuthId;

            let columnState: UserColumnState | null = this.getUserColumnState();

            if (columnState && columnState.userAuthId) {

                const stateIndex = columnState.state?.findIndex(item => item.gridApiName === gridApiName);

                stateIndex !== undefined && stateIndex >= 0 ? columnState.state.splice(stateIndex, 1, { gridApiName, columnState: value}) : columnState.state.push({ gridApiName, columnState: value });

                localStorage.setItem(keys.columnState, this.encrypt(JSON.stringify(Object.assign(columnState))));

            } else {

                const gridColumnState: GridColumnState = {

                    gridApiName: gridApiName,
                    columnState: value
                }

                const columnState: UserColumnState = {

                    userAuthId: userAuthId,
                    state: [gridColumnState]
                }

                localStorage.setItem(keys.columnState, this.encrypt(JSON.stringify(Object.assign(columnState))));
            }
        }
    }

    static getUserColumnState(): UserColumnState {

        if (SharedPreference.isBrowser()) {

            const userAuthId = SharedPreference.getUser().userAuthId;

            let decrypt = localStorage.getItem(keys.columnState) || "";

            let columnState: UserColumnState | null = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

            if (columnState && userAuthId === columnState.userAuthId) {

                SharedPreference.columnState = columnState;

                return columnState;
            }

            SharedPreference.removeAllColumnState();

            return null;
        }

        return null;
    }

    static removeTheme() {

        if (SharedPreference.isBrowser()) localStorage.removeItem(keys.theme);
    }

    static getTheme(): Theme {

        let decrypt = localStorage.getItem(keys.theme) || "";

        SharedPreference.theme = decrypt ? JSON.parse(this.decrypt(decrypt)) : null;

        return SharedPreference.theme ?? { mode: "light" };
    }

    static setTheme(value: Theme): void {

        if (SharedPreference.isBrowser()) localStorage.setItem(keys.theme, this.encrypt(JSON.stringify(Object.assign(value))));
    }

    static removeIsLocked() {

        if(SharedPreference.isBrowser()) localStorage.removeItem(keys.isLocked);
    }

    static setIsLocked(isLocked: boolean): void {

        if (SharedPreference.isBrowser()) {

            const encrypted = this.encrypt(JSON.stringify(isLocked));

            localStorage.setItem(keys.isLocked, encrypted);
        }

    }

    static getIsLocked(): boolean {

        if (SharedPreference.isBrowser()) {

            let decrypt = localStorage.getItem(keys.isLocked);

            SharedPreference.isScreenLocked = decrypt ? JSON.parse(this.decrypt(decrypt)) : true;

            return SharedPreference.isScreenLocked;
        }

        return true;
    }

    private static encrypt(txt: string): string {

        let encJson = CryptoJS.AES.encrypt(JSON.stringify(txt), SharedPreference.endCode).toString();
        let encData = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(encJson));

        return encData;
    }

    private static decrypt(txt: string): string {

        let decData = CryptoJS.enc.Base64.parse(txt).toString(CryptoJS.enc.Utf8);
        let bytes = CryptoJS.AES.decrypt(decData, SharedPreference.endCode).toString(CryptoJS.enc.Utf8);

        return JSON.parse(bytes);
    }

  // static getOneSignalInfo(): string | null {
  //
  //   // Retrieve OneSignal info from localStorage
  //   if (SharedPreference.isBrowser()) {
  //     const encrypted = localStorage.getItem('signal-info');
  //     if (encrypted) {
  //       const decrypted = this.decrypt(encrypted);
  //       return JSON.parse(decrypted);
  //     }
  //
  //     return null
  //   }
  // }
  //
  // static setOneSignalInfo(value: any): void {
  //   if (!SharedPreference.isBrowser()) return;
  //   localStorage.setItem('signal-info', this.encrypt(JSON.stringify(value)));
  // }
  //
  // static removeOneSignalInfo() {
  //     // Remove OneSignal info from localStorage
  //     if (SharedPreference.isBrowser()) {
  //         localStorage.removeItem('signal-info');
  //     }
  // }

  static getOneSignalInfo(): OneSignalInfo | null {
    if (!this.isBrowser()) return null;

    const encrypted = localStorage.getItem('signal-info');
    if (!encrypted) return null;

    try {
      const decrypted = this.decrypt(encrypted);
      return JSON.parse(decrypted) as OneSignalInfo;
    } catch (err) {
      console.warn('[SharedPreference] Failed to load OneSignalInfo:', err);
      return null;
    }
  }

  static setOneSignalInfo(value: OneSignalInfo): void {
    if (!this.isBrowser()) return;

    try {
      const encrypted = this.encrypt(JSON.stringify(value));
      localStorage.setItem('signal-info', encrypted);
    } catch (err) {
      console.error('[SharedPreference] Failed to save OneSignalInfo:', err);
    }
  }

  static removeOneSignalInfo(): void {
    if (this.isBrowser()) {
      localStorage.removeItem('signal-info');
    }
  }

}
