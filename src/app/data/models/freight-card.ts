import { UserAuthSelection } from "./user-auth.model";

export interface FreightCard {

  freightCardId:          string;
  copyStatus:             number;
  copyFreightCardId:      string;
  freightCardCode:        string;
  freightCardTitle:       string;
  activeAt:               Date;
  expireAt:               Date;
  enableStatus:           number;
  createdAt:              Date;
  updatedAt:              Date;
  createdBy:              UserAuthSelection;
  updatedBy:              UserAuthSelection;
}


export interface FreightCardSelection {
  freightCardId?:           string;
  freightCardCode?:         string;
  freightCardTitle?:        string;
}