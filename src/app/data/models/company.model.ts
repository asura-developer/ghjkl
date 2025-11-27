import { FileManager } from "./file-manager.model";

export interface Company {
  companyId?: string;
  companyType?: CompanyType;
  companyCode?: string;
  companyTitle?: string;
  activeStatus?: string;
  activeAt?: string;
  expireAt?: string;
}
export interface CompanySelection{
  companyId?: string;
  companyCode?: string;
  companyTitle?: string;
}
export interface SubCompany {
  subCompanyId?: string;
  company?: Company;
  subCompanyCode?: string;
  subCompanyTitle?: string;
  activeStatus?: string;
  activeAt?: string;
  expireAt?: string;
}
export interface SubCompanySelection{
  subCompanyId?: string;
  subCompanyCode?: string;
  subCompanyTitle?: string;
}
export interface CompanyType {
  companyTypeId?: string;
  companyTypeCode?: string;
  companyTypeTitle?: string;
}

export interface CompanyBranch {
  branchId?: string;
  subCompany?: SubCompany;
  companyBranchType?: CompanyBranchTypeSelection;
  branchCode?: string;
  branchTitle?: string;
  activeStatus?: string;
  activeAt?: string;
  expireAt?: string;
}
export interface BranchSelection{
  branchId?: string;
  branchCode?: string;
  branchTitle?: string;
  timezone?: string;
  subCompany?: SubCompany
}
export interface CompanyBranchTypeSelection {
  companyBranchTypeId?: string;
  companyBranchTypeCode?: string;
  branchTypeTitle?: string;
}

export interface CompanyUser {

  userAuthId?: string;
  accountNumber?: string;
  username?: string;
  staffId?: string;
  password?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  contactPhone?: string;
  gender?: string;
  activeStatus?: number;
  enableStatus?: number;
  createdAt?: string;
  updatedAt?: string;
  activeAt?: string;
  expireAt?: string;
  operationActiveAt?: string;
  operationExpireAt?: string;
  forceChangePassword?: number;
  passwordNeverExpire?: number;
  allowChangePassword?: number;
  passwordExpireInSecond?: number;
  profileImage?: FileManager;
  branch?: CompanyBranch;
  operationBranch?: CompanyBranch;
  company?: Company;
  subCompany?: SubCompany;
  companyUserPosition?: UserPosition;
  companyUserDepartment?: UserDepartment;
  userAuthSystemRoles?: UserAuthSystemRole[];
  userAuthMobileRoles?:UserAuthMobileRole[];
  userAuthSystemRoleAuthorityExtends?: UserAuthSystemRoleAuthorityExtends[];
  userAuthMobileRoleAuthorityExtends?: UserAuthMobileRoleAuthorityExtends[];
  createdBy?: UserReference;
  updatedBy?: UserReference;
}

export interface UserPosition {
  companyUserPositionId?: string;
  companyUserPositionCode?: string;
  userPositionTitle?: string;
}

export interface UserDepartment {
  companyUserDepartmentId?: string;
  companyUserDepartmentCode?: string;
  userDepartmentTitle?: string;
}

export interface UserAuthSystemRole {
  userAuthSystemRoleId?: string;
  companySystemRoleCode?: string;
  companySystemRoleId?: string;
  roleTitle?: string;
}

export interface UserAuthMobileRole{
  userAuthMobileRoleId?: string;
  roleTitle?: string;
  companyMobileRoleCode?: string;
  companyMobileRoleId?: string;
  primaryStatus?: number
}

export interface UserAuthSystemRoleAuthorityExtends{
  userAuthSystemRoleExtendId?:string;
  companySystemAuthorityId?:string;
  systemAuthorityCode?:string;
  authorityTitle?:string;
  activeAt?: string;
  expireAt?: string;
}

export interface UserAuthMobileRoleAuthorityExtends{
  userAuthMobileRoleExtendId?:string;
  companySystemAuthorityId?:string;
  systemAuthorityCode?:string;
  authorityTitle?:string;
  activeAt?: string;
  expireAt?: string;
}


export interface UserReference {
  userAuthId?: string;
  fullName?: string;
  username?: string;
}
