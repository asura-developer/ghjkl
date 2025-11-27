import { BranchSelection } from "./branch.model";
import { CompanySelection } from "./company.model";
import { FileManager } from "./file-manager.model";
import { CommuneSelection, CountrySelection, DistrictSelection, LocationSelection, ProvinceSelection, VillageSelection } from "./location.model";
import { UserAuthSelection } from "./user-auth.model";
import { SalesmanTeamSelection } from './salesman-team.model';
import { AgGridRowModel } from "./app.model";

export interface Customer {
  customerId?:               string;
  freightCard?:              string;
  customerCode?:             string;
  accountNumber?:            string;
  username?:                 string;
  customerName?:             string;
  firstName?:                string;
  middleName?:               string;
  lastName?:                 string;
  fullName?:                 string;
  gender?:                   string;
  remarkDescription?:        string;
  parentCustomer?:           CustomerSelection;
  phoneNumber?:              string;
  email?:                    string;
  address?:                  string;
  contactPerson?:            string;
  contactTelephone?:         string;
  contactPhone?:             string;
  contactEmail?:             string;
  activeAt?:                 Date;
  expireAt?:                 Date;
  forceChangePassword?:      number;
  passwordNeverExpire?:      number;
  passwordExpireInSecond?:   number;
  passwordExpireAt?:         Date;
  allowChangePassword?:      number;
  lastChangePasswordAt?:     Date;
  verifyEmail?:              string;
  verifyEmailAt?:            Date;
  verifyPhoneNumber?:        string;
  verifyPhoneNumberAt?:      Date;
  enableStatus?:             number;
  subCompany?:               CompanySelection;
  branch?:                   BranchSelection;
  operationBranch?:          BranchSelection;
  nationalIdNumber?:         string;
  nationalIdExpireDate?:     Date;
  nationalIdImage?:          FileManager;
  passportNumber?:           string;
  passportExpireDate?:       Date;
  passportImage?:            FileManager;
  country?:                  CountrySelection;
  province?:                 ProvinceSelection;
  district?:                 DistrictSelection;
  commune?:                  CommuneSelection;
  contactAddress?:           string;
  mapLatitude?:              string;
  mapLongitude?:             string;
  postalCode?:               string;
  customerAddresses?:        CustomerAddress[];
  podAtBranchStatus?:        number;
  companyPaymentMethod?:     CompanyPaymentMethodSelection;
  paymentMethodRemark?:      string;
  codEndorsedAccountNumber?: string;
  codEndorsedAccountRef?:    string;
  codEndorsedAccountRemark?: string;
  codCollectedCommission?:   number;
  companyCustomerPlatform?:  CompanyCustomerPlatformSelection;
  companyCustomerType?:      CompanyCustomerTypeSelection;
  salesmanTeam?:             SalesmanTeamSelection;
  createdBy?:                UserAuthSelection;
  createdAt?:                Date;
  updatedBy?:                UserAuthSelection;
  updatedAt?:                Date;
}


export interface CustomerSelection {
  customerId?:               string;
  accountNumber?:            string;
  username?:                 string;
  fullName?:                 string;
  customerName?:             string;
  country?:                  CountrySelection;
  province?:                 ProvinceSelection;
  district?:                 DistrictSelection;
  commune?:                  CommuneSelection;
  village?:                  VillageSelection;
  address?:                  string;
  contactPerson?:            string;
  phoneNumber?:              string;
  email?:                    string;
  faxNumber?:                string;
}

export interface CompanyCustomerPlatformSelection {
  companyCustomerPlatformId?:   string;
  companyCustomerPlatformCode?: string;
  customerPlatformTitle?:       string;
}

export interface CompanyCustomerTypeSelection {
  companyCustomerTypeId?:   string;
  companyCustomerTypeCode?: string;
  customerTypeTitle?:       string;
}

export interface CompanyPaymentMethodSelection {
  companyPaymentMethodId?:    string;
  companyPaymentMethodCode?:  string;
  paymentMethodTitle?: string;
  systemPaymentMethodCode ?: string;
  systemPaymentMethodTitle?: string;
  systemPaymentMethodId?:    string;
}

export interface ShipmentChargeableSelection {
  chargeableOptionId?:    string;
  chargeableOptionCode?:  string;
  chargeableOptionTitle?: string;
}

export interface CustomerAddress extends LocationSelection, AgGridRowModel {

  requiredLocationFields?:  (keyof LocationSelection)[];
  customerAddressId?:       string;
  primaryStatus?:           number;
  contactName?:             string;
  contactPhone?:            string;
  contactEmail?:            string;
  address?:                 string;
}

export interface CustomerCategorySelection {
  customerCategoryId?:    string;
  customerCategoryCode?:  string;
  customerCategoryTitle?: string;
}
