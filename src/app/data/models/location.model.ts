import { UserAuthSelection } from "./user-auth.model";

export interface CountrySelection {
    countryId?:        string;
    countryCode?:      string;
    countryShortCode?: string;
    countryTitle?:     string;
}

export interface Country extends CountrySelection {
    countryTitleNative?:       string;
    countryTitleGoogle?:       string;
    enableStatus?:             number;
    activeAt:                  Date;
    expireAt:                  Date;
    createdBy?:                UserAuthSelection;
    createdAt?:                Date;
    updatedBy?:                UserAuthSelection;
    updatedAt?:                Date;
}

export interface ProvinceSelection {
    provinceId?:        string;
    provinceCode?:      string;
    provinceShortCode?: string;
    provinceTitle?:     string;
}

export interface Province extends ProvinceSelection {
    country?:                CountrySelection;
    provinceTitleNative?:      string;
    provinceTitleGoogle?:      string;
    enableStatus?:             number;
    activeAt:                  Date;
    expireAt:                  Date;
    createdBy?:                UserAuthSelection;
    createdAt?:                Date;
    updatedBy?:                UserAuthSelection;
    updatedAt?:                Date;
}

export interface DistrictSelection {
    districtId?:        string;
    districtCode?:      string;
    districtShortCode?: string;
    districtTitle?:     string;
}

export interface District extends DistrictSelection {
    country?:                CountrySelection;
    province?:               ProvinceSelection;
    districtTitleNative?:      string;
    districtTitleGoogle?:      string;
    enableStatus?:             number;
    activeAt:                  Date;
    expireAt:                  Date;
    createdBy?:                UserAuthSelection;
    createdAt?:                Date;
    updatedBy?:                UserAuthSelection;
    updatedAt?:                Date;
}

export interface CommuneSelection {
    communeId?:        string;
    communeCode?:      string;
    communeShortCode?: string;
    communeTitle?:     string;
}

export interface Commune extends CommuneSelection {
    country?:                  CountrySelection;
    province?:                 ProvinceSelection;
    district?:                 DistrictSelection;
    communeTitleNative?:       string;
    communeTitleGoogle?:       string;
    enableStatus?:             number;
    activeAt:                  Date;
    expireAt:                  Date;
    createdBy?:                UserAuthSelection;
    createdAt?:                Date;
    updatedBy?:                UserAuthSelection;
    updatedAt?:                Date;
}

export interface VillageSelection {
    villageId?:        string;
    villageCode?:      string;
    villageShortCode?: string;
    villageTitle?:     string;
}

export interface Village extends VillageSelection {
    country?:                  CountrySelection;
    province?:                 ProvinceSelection;
    district?:                 DistrictSelection;
    commune?:                  CommuneSelection;
    villageTitleNative?:       string;
    villageTitleGoogle?:       string;
    enableStatus?:             number;
    activeAt:                  Date;
    expireAt:                  Date;
    createdBy?:                UserAuthSelection;
    createdAt?:                Date;
    updatedBy?:                UserAuthSelection;
    updatedAt?:                Date;
}

export interface LocationSelection {
    country?: CountrySelection;
    province?: ProvinceSelection;
    district?: DistrictSelection;
    commune?:  CommuneSelection;
    village?: VillageSelection;
}

export interface LocationTypeaheadSelection {
  country?: CountrySelection;
  province?: ProvinceSelection;
  district?: DistrictSelection;
  commune?:  CommuneSelection;
  village?: VillageSelection;
  locationTitle?: string;
}

