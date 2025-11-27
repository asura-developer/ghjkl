import { SalesGroup } from "./sales-group.model";
import { SalesmanSelection } from "./salesman.modal";
import { UserAuthSelection } from "./user-auth.model";

export interface SalesmanTeam{
  salesmanTeamId:           string;
  salesmanTeamCode:         string;
  salesmanTeamTitle:        string;
  salesGroup:            SalesGroup;
  activeAt:              Date;
  expireAt:              Date;
  enableStatus:          number;
  createdAt:             Date;
  updatedAt:             Date;
  createdBy:             UserAuthSelection;
  updatedBy:             UserAuthSelection;
}

export interface SalesmanTeamSelection{
  salesmanTeamId?:           string;
  salesReferenceId?:         string;
  salesman?:                 SalesmanSelection;
}
