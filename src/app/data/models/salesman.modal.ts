import { BranchSelection, CompanySelection, SubCompanySelection } from "./company.model";
import { SalesTeamSelection } from "./sales-team.modal";
import { SalesmanTypeSelection } from "./salesman-type.model";
import { UserAuthSelection } from "./user-auth.model";

export interface Salesman {

  salesmanId:           string;
  salesmanCode:         string;
  accountNumber?:       string;
  username?:            string;
  company:              CompanySelection;
  subCompany:           SubCompanySelection;
  userAuth:             UserAuthSelection;
  branch:               BranchSelection
  operationBranch:      BranchSelection;
  operationActiveAt?:   string;
  operationExpireAt?:   string;
  salesmanType:         SalesmanTypeSelection;
  salesTeams:           SalesTeamSelection[];
  password:             string;
  firstName?:           string;
  middleName?:          string;
  lastName?:            string;
  fullName?:            string;
  email?:               string;
  contactPhone?:        string;
  gender?:              string;

  forceChangePassword?: number;
  passwordNeverExpire?: number;
  allowChangePassword?: number;
  passwordExpireInSecond?: number;

  activeStatus?:        number;
  enableStatus:         number;
  activeAt:             Date;
  expireAt:             Date;
  createdAt:            Date;
  updatedAt:            Date;
  createdBy:            UserAuthSelection;
  updatedBy:            UserAuthSelection;
}

export interface SalesmanSelection{
  salesmanId?:           string;
  salesmanCode?:         string;
  accountNumber?:        string;
  salesTeam?:            SalesTeamSelection;
  userAuth?:             any;
}
