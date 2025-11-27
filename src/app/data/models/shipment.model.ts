import {CompanyPaymentMethodSelection, CustomerSelection, ShipmentChargeableSelection} from "./customer.model";
import {ShippingTermSelection} from "./shipping-term.model";
import {
  CommuneSelection,
  CountrySelection,
  DistrictSelection,
  ProvinceSelection,
  VillageSelection
} from "./location.model";
import {CompanySiteSelection} from "./site.model";
import {UomSelection} from "./uom.model";
import {CompanyCurrencySelection} from "./company-currency.model";
import {ShipmentMethodSelection} from "./shipment-method.model";
import {CompanyAgentSelection} from "./agent.model";
import {CommoditySelection} from "./commodity.model";
import { ShippingServiceSelection } from "./shipping-service.modal";


export interface Shipment {
  shipmentId?: string;
  shipmentTrackingNumber?: string;
  jobNumber ?: string;
  mblNumber ?: string;
  hblNumber ?: string;
  blCode ?: string;
  customer ?: CustomerSelection;
  shippingService ?: ShippingServiceSelection;
  shippingTermStatus ?: ShippingTermSelection;
  shipper ?: string;
  shipperCountry ?: CountrySelection;
  shipperProvince ?: ProvinceSelection;
  shipperDistrict ?: DistrictSelection;
  shipperCommune ?: CommuneSelection;
  shipperVillage ?: VillageSelection;
  consignee ?: string;
  consigneeCountry ?: CountrySelection;
  consigneeProvince ?: ProvinceSelection;
  consigneeDistrict ?: DistrictSelection;
  consigneeCommune ?: CommuneSelection;
  consigneeVillage ?: VillageSelection;
  notifyParty ?: string;
  placeOfReceiptCountry ?: CountrySelection;
  placeOfReceiptProvince ?: ProvinceSelection;
  placeOfReceiptDistrict ?: DistrictSelection;
  placeOfReceiptCommune ?: CommuneSelection;
  placeOfReceiptVillage ?: VillageSelection;
  loadingSite ?: CompanySiteSelection;
  dischargeSite ?: CompanySiteSelection;
  placeOfDeliverCountry ?: CountrySelection;
  placeOfDeliverProvince ?: ProvinceSelection;
  placeOfDeliverDistrict ?: DistrictSelection;
  placeOfDeliverCommune ?: CommuneSelection;
  placeOfDeliverVillage ?: VillageSelection;
  preCarriageBy ?: string;
  uom ?: ContainerSizeSelection;
  totalPackageAmount ?: number;
  totalPieceAmount ?: number;
  totalWeight ?: number;
  totalCbm ?: number;
  freightCurrency ?: CompanyCurrencySelection;
  companyPaymentMethod ?: CompanyPaymentMethodSelection;
  chargeableOption ?: ShipmentChargeableSelection;
  issuedBillStatus ?: number;
  issuedBillBranch ?: IssuedBillBranch;
  issuedBillAt ?: string;
  shippingMark ?: string;
  shipmentRemark ?: string;
  description ?: string;
  shipmentContainers ?: ShipmentContainer[];
  shipmentRoute ?: ShipmentRoute;
  createdBy ?: CreateBy;
  createdAt ?: string;
  updatedBy ?: CreateBy;
  updatedAt ?: string;
  firstOriginDepartureAt ?: string;
  authorizationTo ?: string;
  authorizationAr?: string;
  authorizationBranch?: authorizationBranch;
  authorizationBy?: CreateBy;
}

export interface ShipmentContainer {
  shipmentContainerId ?: string;
  containerNumber ?: string;
  containerSize?: UomSelection;
  containerSealNumber ?: string;
  totalPackageAmount ?: number;
  totalPieceAmount ?: number;
  totalWeight ?: number;
  totalCbm ?: number;
  shipmentItems ?: Shipment[];
}

export interface Shipment {
  shipmentItemId ?: string;
  commodity ?: CommoditySelection;
  hsCode ?: string;
  commodityRemark ?: string;
  packageAmount ?: number;
  pieceAmount ?: number;
  totalWeight ?: number;
  totalCbm ?: number;
}

export interface ShipmentRoute {
  shipmentRouteId ?: string;
  mblNumber ?: string;
  hblNumber ?: string;
  agent ?: CompanyAgentSelection;
  originCountry ?: CountrySelection;
  originProvince ?: ProvinceSelection;
  originDistrict ?: DistrictSelection;
  originCommune ?: CommuneSelection;
  originVillage ?: VillageSelection;
  destinationCountry ?: CountrySelection;
  destinationProvince ?: ProvinceSelection;
  destinationDistrict ?: DistrictSelection;
  destinationCommune ?: CommuneSelection;
  destinationVillage ?: VillageSelection;
  carrierName ?: string;
  vesselName ?: string;
  voyageNumber ?: string;
  shippingMethod ?: ShipmentMethodSelection;
  etaAt ?: string;
  etdAt ?: string;
  orderLevel ?: number;

}

export interface CreateBy {
  userAuthId?: string;
  username?: string;
  fullName?: string;
}


export interface ContainerSizeSelection {
  containerSizeId?: string;
  containerSizeCode?: string;
  containerSizeTitle?: string;
  uomTitle ?: string;
}


export interface IssuedBillBranch extends CompanySiteSelection {
  branchId?: string;
  branchCode?: string;
  branchTitle?: string;

}

export interface authorizationBranch {
  branchId?: string;
  branchCode?: string;
  branchTitle?: string;
  timezone?: string;
  province?: ProvinceSelection;
}
