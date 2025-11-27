import {
  CommuneSelection,
  CountrySelection,
  DistrictSelection,
  ProvinceSelection,
  VillageSelection
} from "./location.model";

export interface Site {

}


export interface CompanySiteSelection {
  siteId?: string;
  siteCode?: string;
  siteTitle?: string;
  country?: CountrySelection,
  province?: ProvinceSelection,
  district?: DistrictSelection;
  commune?: CommuneSelection;
  village?: VillageSelection;
  contactPerson ?: string;
  contactPhone ?: string;
}


export interface CompanySiteTypeSelection {
  companySiteTypeId?: string;
  systemSiteTypeCode?: string;
  siteTypeTitle?: string;
}
