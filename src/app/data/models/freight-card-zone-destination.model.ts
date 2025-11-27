import { CommuneSelection, CountrySelection, DistrictSelection, ProvinceSelection, VillageSelection } from "./location.model";
import { UserAuthSelection } from "./user-auth.model";

export interface FreightCardZoneDestination {
    freightCardZoneDestinationId:   string;
    country?:                       CountrySelection;
    province?:                      ProvinceSelection;
    district?:                      DistrictSelection;
    commune?:                       CommuneSelection;
    village?:                       VillageSelection;
    activeAt?:                      Date;
    expireAt?:                      Date;
    enableStatus?:                  number;
    createdAt?:                     Date;
    updatedAt?:                     Date;
    createdBy?:                     UserAuthSelection;
    updatedBy?:                     UserAuthSelection;
}