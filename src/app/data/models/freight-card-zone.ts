import { FreightCardZoneDestination } from "./freight-card-zone-destination.model";
import { FreightCardZoneOrigin } from "./freight-card-zone-origin.model";
import { FreightCardZoneRate } from "./freight-card-zone-rate.model";
import { UserAuthSelection } from "./user-auth.model";

export interface FreightCardZone {

  freightCardZoneId:              string;
  copyStatus:                     number;
  copyFreightCardZoneId:          string;
  freightCardZoneCode:            string;
  freightCardZoneTitle:           string;
  freightCardZoneOrigins?:        FreightCardZoneOrigin[];
  freightCardZoneDestinations?:   FreightCardZoneDestination[];
  freightCardZoneRates?:          FreightCardZoneRate[];
  activeAt?:                      Date;
  expireAt?:                      Date;
  enableStatus?:                  number;
  createdAt?:                     Date;
  updatedAt?:                     Date;
  createdBy?:                     UserAuthSelection;
  updatedBy?:                     UserAuthSelection;
}

export interface freightCardZoneSelection {

  freightCardZoneId?:           string;
  freightCardZoneCode?:         string;
  freightCardZoneTitle?:        string;
}