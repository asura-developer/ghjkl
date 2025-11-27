import { CommodityTypeSelection } from "./commodity-type.model";
import { CurrencySelection } from "./currency.model";
import { UserAuthSelection } from "./user-auth.model";

export interface FreightCardZoneRate {
    freightCardZoneRateId?:     string;
    chargeableOption?:          number;
    minValue?:                   number;
    maxValue?:                   number;
    basicPrice?:                 number;
    price?:                      number;
    currency?:                   CurrencySelection;
    usdBasicPrice?:              number;
    usdPrice?:                   number;
    currencyRate?:               number;
    rateOption?:                 number;
    freightCardZoneRateCommodityTypes?: FreightCardZoneRateCommodityType[];

    activeAt?:                   Date;
    expireAt?:                   Date;
    enableStatus?:               number;
    createdAt?:                  Date;
    updatedAt?:                  Date;
    createdBy?:                  UserAuthSelection;
    updatedBy?:                  UserAuthSelection;
}

export interface FreightCardZoneRateCommodityType {
    freightCardZoneRateCommodityTypeId?: string;
    commodityType?:      CommodityTypeSelection;
    basicPrice?:         number;
    price?:              number;
    usdBasicPrice?:      number;
    usdPrice?:           number;
    additionalOption?:   number;
}
