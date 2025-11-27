import { UserAuthSelection } from "./user-auth.model";

export interface SalesGroup {

  salesGroupId:           string;
  salesGroupCode:         string;
  salesGroupTitle:        string;
  activeAt:               Date;
  expireAt:               Date;
  enableStatus:           number;
  createdAt:              Date;
  updatedAt:              Date;
  createdBy:              UserAuthSelection;
  updatedBy:              UserAuthSelection;
}


export interface SalesGroupSelection {
  salesGroupId?:           string;
  salesGroupCode?:         string;
  salesGroupTitle?:        string;
}
