import { UserAuthSelection } from "./user-auth.model";

export interface CommodityType {

    commodityTypeId:    string;
    commodityTypeCode:  string;
    commodityTypeTitle: string;
    activeAt:           Date;
    expireAt:           Date;
    enableStatus:       number;
    createdAt:          Date;
    updatedAt:          Date;
    createdBy:          UserAuthSelection;
    updatedBy:          UserAuthSelection;
}

export interface CommodityTypeSelection {

    commodityTypeId?:    string;
    commodityTypeCode?:  string;
    commodityTypeTitle?: string;
}