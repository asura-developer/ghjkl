import { BranchSelection, SubCompanySelection } from "./company.model";
import { FileManager } from "./file-manager.model";

export class User {

    userAuthId?: string;
    accountNumber?: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    branch?: BranchSelection;
    homeBranch?: BranchSelection
}

export interface UserAuthSelection {

    userAuthId?:    string;
    accountNumber?: string;
    firstName?:     string;
    lastName?:      string;
    fullName?:      string;
    username?:      string;
    contactPhone?: string;
}

export interface UserAuthProfile {

    userAuthId?:                         string;
    accountNumber?:                      string;
    staffId?:                            string;
    username?:                           string;
    firstName?:                          string;
    middleName?:                         string;
    lastName?:                           string;
    fullName?:                           string;
    gender?:                             string;
    contactPhone?:                       string;
    profileImage?:                       FileManager;
    operationActiveAt?:                  Date;
    operationExpireAt?:                  Date;
    activeAt?:                           Date;
    expireAt?:                           Date;
    forceChangePassword?:                number;
    passwordNeverExpire?:                number;
    passwordExpireInSecond?:             number;
    passwordExpireAt?:                   Date;
    allowChangePassword?:                number;
    lastChangePasswordAt?:               Date;
    enableStatus?:                       number;
    subCompany?:                         SubCompanySelection;
    branch?:                             BranchSelection;
    operationBranch?:                    BranchSelection;
    companyUserPosition?:                CompanyUserPositionSelection;
    companyUserDepartment?:              CompanyUserDepartmentSelection;
    createdBy?:                          UserAuthSelection;
    createdAt?:                          Date;
    updatedBy?:                          UserAuthSelection;
    updatedAt?:                          Date;
    userAuthSystemRoles?:                UserAuthSystemRoleSelection[];
    userAuthSystemRoleAuthorityExtends?: UserAuthSystemRoleAuthorityExtendSelection[];
    userAuthMobileRoles?:                UserAuthMobileRoleSelection[];
    userAuthMobileRoleAuthorityExtends?: UserAuthMobileRoleAuthorityExtendSelection[];
}

export interface CompanyUserDepartmentSelection {

    companyUserDepartmentId?:   string;
    companyUserDepartmentCode?: string;
    userDepartmentTitle?:       string;
}

export interface CompanyUserPositionSelection {

    companyUserPositionId?:   string;
    companyUserPositionCode?: string;
    userPositionTitle?:       string;
}

export interface UserAuthMobileRoleSelection {

    userAuthMobileRoleId?:  string;
    companyMobileRoleId?:   string;
    companyMobileRoleCode?: string;
    roleTitle?:             string;
    primaryStatus?:         number;
}

export interface UserAuthSystemRoleSelection {

    userAuthSystemRoleId?:  string;
    companySystemRoleId?:   string;
    companySystemRoleCode?: string;
    roleTitle?:             string;
}

export interface UserAuthSystemRoleAuthorityExtendSelection {

    userAuthSystemRoleExtendId?: string;
    companySystemAuthorityId?:   string;
    systemAuthorityCode?:        string;
    authorityTitle?:             string;
    activeAt?:                   Date;
    expireAt?:                   Date;
}

export interface UserAuthMobileRoleAuthorityExtendSelection {

    userAuthMobileRoleExtendId?: string;
    companySystemAuthorityId?:   string;
    systemAuthorityCode?:        string;
    authorityTitle?:             string;
    activeAt?:                   Date;
    expireAt?:                   Date;
}
