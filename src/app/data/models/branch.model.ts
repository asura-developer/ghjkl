import { CompanyBranchTypeSelection, CompanySelection, SubCompanySelection } from "./company.model";
import { FileManager } from "./file-manager.model";
import { CommuneSelection, CountrySelection, DistrictSelection, ProvinceSelection } from "./location.model";
import { GmtTimezoneSelection } from "./timezone.model";
import { UserAuthSelection } from "./user-auth.model";

export interface Branch {
    branchId?:                string;
    branchCode?:              string;
    branchTitle?:             string;
    postalCode?:              string;
    checkPointContactPerson?: string;
    checkPointContactPhone?:  string;
    country?:                 CountrySelection;
    province?:                ProvinceSelection;
    district?:                DistrictSelection;
    commune?:                 CommuneSelection;
    branchAddress?:           string;
    branchImage?:             FileManager;
    latitude?:                number;
    longitude?:               number;
    gmtTimezone?:             GmtTimezoneSelection;
    activeAt?:                Date;
    expireAt?:                Date;
    visibleStatus?:           number;
    enableStatus?:            number;
    company?:                 CompanySelection;
    subCompany?:              SubCompanySelection;
    companyBranchType?:       CompanyBranchTypeSelection;
    createdBy?:               UserAuthSelection;
    createdAt?:               Date;
    updatedBy?:               UserAuthSelection;
    updatedAt?:               Date;
    branchCurrencies?:        BranchCurrencySelection[];
    branchPaymentMethods?:    BranchPaymentMethodSelection[];
    branchPaymentGateways?:   BranchPaymentGatewaySelection[];
}

export interface BranchCurrencySelection {
    branchCurrencyId?:  string;
    currencyId?: string;
    currencyCode?:      string;
    currencySymbol?:    string;
    rateExchange?:      number;
    rateBuyIn?:         number;
    rateSaleOut?:       number;
    rateCrossBuyIn?:    number;
    rateCrossSaleOut?:  number;
    primaryStatus?:     number;
}

export interface BranchPaymentMethodSelection {
    branchPaymentMethodId?:   string;
    companyPaymentMethodId?:  string;
    systemPaymentMethodCode?: string;
    paymentMethodTitle?:      string;
    primaryStatus?:     number;
}


export interface BranchPaymentGatewaySelection {
    branchPaymentGatewayId?:   string;
    companyPaymentGatewayId?:  string;
    systemPaymentGatewayCode?: string;
    paymentGatewayTitle?:      string;
    primaryStatus?:     number;
}

export interface BranchSelection {
    branchId?:    string;
    branchCode?:  string;
    branchTitle?: string;
}