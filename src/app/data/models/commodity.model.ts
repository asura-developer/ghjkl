import { CommodityTypeSelection } from "./commodity-type.model";
import { UserAuthSelection } from "./user-auth.model";

export interface Commodity {

    commodityId?:      string;
    commodityCode?:    string;
    commodityType?:    CommodityTypeSelection;
    commodityTitle?:   string;
    commodityIconUrl?: string;
    activeAt?:         Date;
    expireAt?:         Date;
    enableStatus?:     number;
    createdAt?:        Date;
    updatedAt?:        Date;
    createdBy?:        UserAuthSelection;
    updatedBy?:        UserAuthSelection;
}


export interface CommoditySelection {
    commodityId?:      string;
    commodityCode?:    string;
    commodityTitle?:   string;
    commodityIconUrl?: string;
}
