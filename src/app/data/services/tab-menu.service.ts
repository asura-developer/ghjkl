import {Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {BehaviorSubject, Observable} from 'rxjs';
import {SideBarMenu} from '../models/sidebar-menu.model';
import {SidebarLinkService} from './sidebar-link.service';
import {ShipmentRouteComponent} from "../../pages/app/shipment/shipment-route/shipment-route.component";

@Injectable({
  providedIn: 'root'
})
export class TabMenuService {

  private _agentID: string = '17d62643-7727-410d-b9cb-ca889a3edc70';
  private _customerID: string = 'b055785c-953c-4594-9d56-63546cfe3295';
  private _customerAddressID: string = 'f9e7ae12-350a-464c-92d3-7d89ce86611f';
  private _customerAddressListID: string = 'f9e7ae12-350a-464c-92d3-7d89ce86611f';
  private _customerDocumentID: string = '454cb2d6-daf6-4586-932a-42ce62ef0e8a';
  private _customerApproachStausID: string = '1f64c2b4-ad9d-4355-bbcd-47dd4dbf4b7f';
  private _customerDocumentOperationID: string = '2a5998b6-4bd4-4ed7-b04a-01f884d6a329';
  private _customerDocumentListID: string = '4668fa04-83be-4257-96ab-2fb2c95c94d3';
  private _customerApproachStatusFileManagerListID: string = '115097f8-de78-4fe6-92d1-6041e3e498ae';
  private _customerApproachStatusFileManagerDetailID: string = '89b354b0-2abd-47e3-8025-767739f8cf8b';
  private _companyID: string = 'fe9c5117-1ddd-4904-9b49-b1d55dcdc214';
  private _subCompanyID: string = '6113054f-24cc-48d3-8d28-cdfc02f61068';
  private _companyBranchID: string = '28595860-abc7-48e1-b647-c6bff2c75dba';
  private _siteID: string = 'ea3b6c20-1fbc-4da3-9d69-d3eae758b817';
  private _companyUserID: string = '6e2351ee-c177-47b3-b456-84e8640d8515';
  private _salesGroupID: string = '3e562ad2-8554-4d69-91df-edebc5ea4892';
  private _salesTeamID: string = '47dd1b87-1950-4ecf-aa3c-99b587b9bfff';
  private _salesmanID: string = '4da5d780-5c53-4ab9-aa38-841e4750162e';
  private _freightCardCreateID: string = 'a6457022-d8a5-4b23-ab1d-3b1cee99f4bd';
  private _freightCardZoneListID: string = 'cb2fdfb8-45fd-455d-add3-9a81a5ea4c20';
  private _freightCardZoneCreateID: string = 'cb2fdfb8-45fd-455d-add3-9a81a5ea4c20';
  private _freightCardZoneDetailID: string = 'cb2fdfb8-45fd-455d-add3-9a81a5ea4c20';
  private _shipmentChargeableID: string = 'f5f1e8f4-5d4b-4d9f-8d7c-5f4f1b6e7f6a';
  private _companySystemAuthorityID: string = '2934b6cd-a8b8-4543-87b2-6c233f418963';
  private _companyUserSystemRoleID: string = 'e17302a3-464e-4e75-984d-5a9d2b1e2895';
  private _companyUserMobileRoleID: string = '0b3b41ef-dea1-4021-af1e-ff9bb4c900bd';
  private _commodityID: string = 'a294fe03-02ac-45c0-8f04-fe60d251411f';
  private _commodityTypeID: string = 'd6cc85e7-5ff3-47e4-84c4-8f707ff6c231';
  private _checkPointID: string = '763397be-44ad-4029-b981-bee62c70ca4a';
  private _customerSectorListID: string = '63135015-9be3-4aeb-bec6-a0295e89376a';
  private _shipmentID: string = '622e4f94-e587-4d0d-ab0c-9b7e86e28e08';
  private _countryID: string = 'd9351f26-3c92-4c24-87ad-5089af8273dc';
  private _provinceID: string = '3c350271-ad73-4d20-a797-4f59404c6464';
  private _districtID: string = '8026daf3-3ce3-4d5d-9304-6d50d93e68c2';
  private _communeID: string = 'c7340386-b5c2-4658-be0c-5b28279c9029';
  private _villageID: string = 'd6e5a1ba-075f-4e3e-bf24-a9d566d67763';
  private _shipmentCheckPointID: string = 'd6e5a1ba-075f-4e3e-bf24-a9d566d67764';
  private _statementAmountID: string = 'd6e5a1ba-075f-4e3e-bf24-a9d566d67765';
  private _quotationId: string = 'b7e2e2c1-2c3a-4e7a-9b1d-8e2e4a1c9f3b'
  private _quotationInvoiceStatementId: string = 'b7e2e2c1-2c3a-4e7a-9b1d-8e2e4a1c9f3c';
  private _advanceClearanceId: string = 'b7e2e2c1-2c3a-4e7a-9b1d-8e2e4a1c9f3d';
  private _shipmentRouteId: string = 'b7e2e2c1-2c3a-4e7a-9b1d-8e2e4a1c9f3e';

  private _tab: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private _tabs: Observable<any> = this._tab.asObservable();

  private _tabUpdate: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private _tabsUpdate: Observable<any> = this._tabUpdate.asObservable();

  constructor(
    private router: Router,
    private sidebarLinkService: SidebarLinkService
  ) { }

  createSideBarTabMenu(sideBarMenu: SideBarMenu) {
    let url = this.router.url;
    let paths = url.split('/');

    if (paths.length > 1) {

      let path = paths[1] == '' ? 'application' : paths[1];

      let menuUrl = sideBarMenu.link ?? '';
      let menuPaths = menuUrl.split('/');

      if (menuPaths.length > 1) {

        let menuPath = menuPaths[1] == '' ? 'application' : menuPaths[1];

        if (path != "" && path === menuPath) {

          this._tab.next(sideBarMenu);
        }
      }
    }
  }

  createLocalSideBarTabMenu(sideBarMenu: SideBarMenu) {

    this._tab.next(sideBarMenu);
  }

  generateSideBarTabMenu(): Observable<any> {

    return this._tabs;
  }

  getSideBarTabs(): any[] {
    const currentTab = this._tab.getValue();
    return currentTab ? [currentTab] : [];
  }

  getTabs(): any[] {
    return this.getSideBarTabs();
  }

  find(tabId: string): any {
    const currentTab = this._tab.getValue();
    if (currentTab && (currentTab.id === tabId || currentTab.code === tabId || currentTab.name === tabId)) {
      return currentTab;
    }
    return null;
  }

  requestUpdateSideBarTabMenu(code: string, sideBarMenu: SideBarMenu) {

    this._tabUpdate.next({ code: code, sideBarMenu: sideBarMenu });
  }

  updatedSideBarTabMenu(): Observable<any> {

    return this._tabsUpdate;
  }

  agent(id: string = this._agentID, code: string = 'NEW-AGENT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'AgentDetailComponent',
      link: this.sidebarLinkService.path('LSTAGN'),
      data: data
    };

    return sideBarMenuItem;
  }

  customer(id: string = this._customerID, code: string = 'NEW-CUSTOMER', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerDetailComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerAddressList(id: string = this._customerAddressListID, code: string = 'CUSTOMER-ADDRESSES-LIST', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerAddressListComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerAddress(id: string = this._customerAddressID, code: string = 'NEW-CUSTOMER-ADDRESS', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerAddressDetailComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerDocumentList(id: string = this._customerDocumentListID, code: string = 'CUSTOMER-DOCUMENT-LIST', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerFileManagerListComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerDocumentOperation(id: string = this._customerDocumentOperationID, code: string = 'CUSTOMER-DOCUMENT-OPERATION', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerFileManagerOperationComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerDocument(id: string = this._customerDocumentID, code: string = 'NEW-CUSTOMER-DOCUMENT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerFileManagerDetailComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerApproachStatus(id: string = this._customerApproachStausID, code: string = 'NEW-CUSTOMER-APPROACH-STATUS', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerApproachStatusDetailComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerApproachStatusList(id: string = this._customerDocumentListID, code: string = 'CUSTOMER-APPROACH-STATUS-LIST', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerApproachStatusListComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerApproachStatusFileManagerList(id: string = this._customerApproachStatusFileManagerListID, code: string = 'CUSTOMER-APPROACH-STATUS-FILE-MANAGER-LIST', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerApproachStatusFileManagerListComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerApproachStatusFileManagerDetail(id: string = this._customerApproachStatusFileManagerDetailID, code: string = 'CUSTOMER-APPROACH-STATUS-FILE-MANAGER-DETAIL', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerApproachStatusFileManagerDetailComponent',
      link: this.sidebarLinkService.path('LSTCSM'),
      data: data
    };

    return sideBarMenuItem;
  }

  commodity(id: string = this._commodityID, code: string = 'NEW-COMMODITY', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CommodityDetailComponent',
      link: this.sidebarLinkService.path('LSTCMD'),
      data: data
    };

    return sideBarMenuItem;
  }

  commodityType(id: string = this._commodityTypeID, code: string = 'NEW-COMMODITY-TYPE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CommodityTypeDetailComponent',
      link: this.sidebarLinkService.path('LSTCMT'),
      data: data
    };

    return sideBarMenuItem;
  }

  checkpoint(id: string = this._checkPointID, code: string = 'NEW-CHECKPOINT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CheckPointDetailComponent',
      link: this.sidebarLinkService.path('LSTCHP'),
      data: data
    };

    return sideBarMenuItem;
  }

  customerSector(id: string = this._customerSectorListID, code: string = 'NEW-CUSTOMER-SECTOR', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CustomerSectorDetailComponent',
      link: this.sidebarLinkService.path('LSTCSE'),
      data: data
    };

    return sideBarMenuItem;
  }

  company(id: string = this._companyID, code: string = 'NEW-COMPANY', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CompanyDetailComponent',
      link: this.sidebarLinkService.path('LSTCPN'),
      data: data
    };

    return sideBarMenuItem;
  }

  subCompany(id: string = this._subCompanyID, code: string = 'NEW-SUB-COMPANY', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'SubCompanyDetailComponent',
      link: this.sidebarLinkService.path('LSTSBC'),
      data: data
    };

    return sideBarMenuItem;
  }

  companyBranch(id: string = this._companyBranchID, code: string = 'NEW-BRANCH', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CompanyBranchDetailComponent',
      link: this.sidebarLinkService.path('LSTBRN'),
      data: data
    };

    return sideBarMenuItem;
  }

  site(id: string = this._siteID, code: string = 'NEW-SITE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'SiteDetailComponent',
      link: this.sidebarLinkService.path('LSTSIT'),
      data: data
    };

    return sideBarMenuItem;
  }

  companyUser(id: string = this._companyUserID, code: string = 'NEW-COMPANY-USER', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CompanyUserDetailComponent',
      link: this.sidebarLinkService.path('LSTUAU'),
      data: data
    };

    return sideBarMenuItem;
  }

  salesGroup(id: string = this._salesGroupID, code: string = 'NEW-SALES-GROUP', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'SalesGroupDetailComponent',
      link: this.sidebarLinkService.path('LSTSLG'),
      data: data
    };

    return sideBarMenuItem;
  }

  salesTeam(id: string = this._salesTeamID, code: string = 'NEW-SALES-TEAM', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'SalesTeamDetailComponent',
      link: this.sidebarLinkService.path('LSTSLT'),
      data: data
    };

    return sideBarMenuItem;
  }

  salesman(id: string = this._salesmanID, code: string = 'NEW-SALESMAN', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'SalesmanDetailComponent',
      link: this.sidebarLinkService.path('LSTSLM'),
      data: data
    };

    return sideBarMenuItem;
  }

  freightCard(id: string = this._freightCardCreateID, code: string = 'NEW-FREIGHT-CARD', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'FreightCardDetailComponent',
      link: this.sidebarLinkService.path('LSTFRC'),
      data: data
    };

    return sideBarMenuItem;
  }

  freightCardCreate(id: string = this._freightCardCreateID, code: string = 'NEW-FREIGHT-CARD', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'FreightCardCreateComponent',
      link: this.sidebarLinkService.path('LSTFRC'),
      data: data
    };

    return sideBarMenuItem;
  }

  freightCardZoneList(id: string = this._freightCardZoneListID, code: string = 'LIST-FREIGHT-CARD-ZONE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'FreightCardZoneListComponent',
      link: this.sidebarLinkService.path('LSTFCZ'),
      data: data
    };

    return sideBarMenuItem;
  }

  freightCardZoneCreate(id: string = this._freightCardZoneCreateID, code: string = 'NEW-FREIGHT-CARD-ZONE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'FreightCardZoneCreateComponent',
      link: this.sidebarLinkService.path('LSTFCZ'),
      data: data
    };

    return sideBarMenuItem;
  }

  freightCardZoneDetail(id: string = this._freightCardZoneDetailID, code: string = 'DETAIL-FREIGHT-CARD-ZONE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'FreightCardZoneDetailComponent',
      link: this.sidebarLinkService.path('LSTFCZ'),
      data: data
    };

    return sideBarMenuItem;
  }

  shipmentChargeable(id: string = this._shipmentChargeableID, code: string = 'NEW-SHIPMENT-CHARGEABLE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'ShipmentChargeableDetailComponent',
      link: this.sidebarLinkService.path('LSTSCHG'),
      data: data
    };

    return sideBarMenuItem;
  }
  companySystemAuthority(id: string = this._companySystemAuthorityID, code: string = 'NEW-SYSTEM-AUTHORITY', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CompanySystemAuthorityDetailComponent',
      link: this.sidebarLinkService.path('LSTCSA'),
      data: data
    };

    return sideBarMenuItem;
  }

  companyUserSystemRole(id: string = this._companyUserSystemRoleID, code: string = 'NEW-SYSTEM-ROLE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CompanyUserSystemRoleDetailComponent',
      link: this.sidebarLinkService.path('LSTSSR'),
      data: data
    };

    return sideBarMenuItem;
  }

  companyUserMobileRole(id: string = this._companyUserMobileRoleID, code: string = 'NEW-MOBILE-ROLE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CompanyUserMobileRoleDetailComponent',
      link: this.sidebarLinkService.path('LSTMBR'),
      data: data
    };

    return sideBarMenuItem;
  }

  shipment(id: string = this._shipmentID, code: string = 'NEW-SHIPMENT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'ShipmentDetailComponent',
      link: this.sidebarLinkService.path('LSTSHP'),
      data: data
    };

    return sideBarMenuItem;
  }

  shipmentCheckPoint(id: string = this._shipmentCheckPointID, code: string = 'NEW-SHIPMENT-CHECKPOINT', data: any = null) {
    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'ShipmentCheckpointDetailComponent',
      link: this.sidebarLinkService.path('LSTSHP'),
      data: data
    };

    return sideBarMenuItem;
  }

  country(id: string = this._countryID, code: string = 'NEW-COUNTRY', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CountryDetailComponent',
      link: this.sidebarLinkService.path('LSTCTR'),
      data: data
    };

    return sideBarMenuItem;
  }

  province(id: string = this._provinceID, code: string = 'NEW-PROVINCE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'ProvinceDetailComponent',
      link: this.sidebarLinkService.path('LSTPRV'),
      data: data
    };

    return sideBarMenuItem;
  }

  district(id: string = this._districtID, code: string = 'NEW-DISTRICT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'DistrictDetailComponent',
      link: this.sidebarLinkService.path('LSTDST'),
      data: data
    };

    return sideBarMenuItem;
  }

  commune(id: string = this._communeID, code: string = 'NEW-COMMUNE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'CommuneDetailComponent',
      link: this.sidebarLinkService.path('LSTCOM'),
      data: data
    };

    return sideBarMenuItem;
  }

  village(id: string = this._villageID, code: string = 'NEW-VILLAGE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'VillageDetailComponent',
      link: this.sidebarLinkService.path('LSTVLG'),
      data: data
    };

    return sideBarMenuItem;
  }

  statementAmount(id: string = this._statementAmountID, code: string = 'NEW-STATEMENT-AMOUNT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'StatementAmountDetailComponent',
      link: this.sidebarLinkService.path('LSTSHP'),
      data: data
    };

    return sideBarMenuItem;
  }

  quotation(id: string = this._quotationId, code: string = 'NEW-QUOTATION', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'QuotationDetailComponent',
      link: this.sidebarLinkService.path('LSTQTT'),
      data: data
    };

    return sideBarMenuItem;
  }

  quotationInvoiceStatement(id: string = this._quotationInvoiceStatementId, code: string = 'NEW-QUOTATION-INVOICE-STATEMENT', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'QuotationInvoiceStatementDetailComponent',
      link: this.sidebarLinkService.path('LSTQTT'),
      data: data
    };

    return sideBarMenuItem;
  }

  advanceClearance(id: string = this._advanceClearanceId, code: string = 'NEW-ADVANCE-CLEARANCE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'AdvanceClearanceComponent',
      link: this.sidebarLinkService.path('LSTSHP'),
      data: data
    };

    return sideBarMenuItem;
  }

  shipmentRoute(id: string = this._shipmentRouteId, code: string = 'NEW-SHIPPING_ROUTE', data: any = null) {

    let sideBarMenuItem: SideBarMenu = {
      id: id,
      code: code,
      label: code,
      componentName: 'ShipmentRouteComponent',
      link: this.sidebarLinkService.path('LSTSHP'),
      data: data
    };

    return sideBarMenuItem;
  }



}
