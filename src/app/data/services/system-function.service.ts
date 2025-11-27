import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { environment } from 'src/environments/environment';
import { Api } from '../models/api.models';
import { SystemFunction } from '../models/system-function';
import { RequestService } from './request.service';
import { SidebarFunctionService } from './sidebar-function.service';

@Injectable({
  providedIn: 'root'
})
export class SystemFunctionService {

  private systemFunctions: SystemFunction[] = [];

  constructor(
    private requestService: RequestService,
    private sidebarFunctionService: SidebarFunctionService
  ) { }

  validFunction(functionCode: string): boolean {

    var isExist: boolean = false;

    if (this.systemFunctions.length == 0) {

      this.systemFunctions = SharedPreference.getSystemFunctions();
    }

    this.systemFunctions.forEach((fn: SystemFunction) => {

      if (!isExist && fn.systemAuthorityCode == functionCode) {

        isExist = true;
        return;
      }
    });

    return isExist;
  }

  systemFunction(): Observable<Api> {

    this.systemFunctions = [];

    let newParams = {
      "sysCode": "SYS",
      "roleCode": "",
      "onlyExtend": false,
      "requiredMenu": true,
      "platformCode": "WEB"
    };

    return this.requestService.postJSON<Api>(environment.v1.authTokenAuthority, { "params": newParams }).pipe(
      map(res => {

        let data = res.payload.data ?? [];

        this.systemFunctions = data;

        if (data.length > 0) {

          // Config App SideBar Menu
          SharedPreference.setAppSideBarMenuItems(
            this.sidebarFunctionService.configAppSideBarMenuItems(data as SystemFunction[])
          );

          // Config Sales & Marketing SideBar Menu
          SharedPreference.setSalesMarketingSideBarMenuItems(
            this.sidebarFunctionService.configSalesMarketingSideBarMenuItems(data as SystemFunction[])
          );

          // Config Miscellaneous SideBar Menu
          SharedPreference.setMiscellaneousSideBarMenuItems(
            this.sidebarFunctionService.configMiscellaneousSideBarMenuItems(data as SystemFunction[])
          );

          // Config Admin SideBar Menu
          SharedPreference.setAdminSideBarMenuItems(
            this.sidebarFunctionService.configAdminSideBarMenuItems(data as SystemFunction[])
          );
        }
        
        return res;
      })
    )
  }
}
