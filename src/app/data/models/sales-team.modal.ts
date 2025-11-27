import { SalesGroup } from "./sales-group.model";
import { SalesmanSelection } from "./salesman.modal";

import { UserAuthSelection } from "./user-auth.model";
import { SalesGroupSelection } from './sales-group.model';

export interface  SalesTeam{
  salesTeamId:           string;
  salesTeamCode:         string;
  salesTeamTitle:        string;
  salesGroup:            SalesGroup;
  salesmen:              SalesmanSelection[];
  activeAt:              Date;
  expireAt:              Date;
  enableStatus:          number;
  createdAt:             Date;
  updatedAt:             Date;
  createdBy:             UserAuthSelection;
  updatedBy:             UserAuthSelection;
}
export interface SalesTeamSelection{
  salesTeamId?:           string;
  salesTeamCode?:         string;
  salesTeamTitle?:        string;
  salesGroup?:            SalesGroupSelection;
}
