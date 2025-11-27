import { UserAuthSelection } from "./user-auth.model";

export interface CompanySystemAuthority {
    companySystemAuthorityId?:        string;
    systemAuthorityCode?:              string;
    authorityTitle?:                  string;
    authorityTitleEn?:                string;
    authorityTitleKh?:                string;
    authorityTitleCn?:                string;
    enableStatus?:                    number;
    activeAt?:                        Date;
    expireAt?:                        Date;
    createdBy?:                       UserAuthSelection;
    createdAt?:                       Date;
    updatedBy?:                       UserAuthSelection;
    updatedAt?:                       Date;
    companySystemAuthorityPlatforms?: CompanySystemAuthorityPlatform[];
}

export interface CompanySystemAuthorityPlatform {
    companySystemAuthorityPlatformId?: string;
    authorityPlatformCode?:            string;
    title?:                            string;
    titleEn?:                          string;
    titleKh?:                          string;
    titleCn?:                          string;
    subtitle?:                         string;
    subtitleEn?:                       string;
    subtitleKh?:                       string;
    subtitleCn?:                       string;
    functionCode?:                     string;
    functionData?:                     string;
    image?:                            string;
    imageUrl?:                         string;
    iconUrl?:                          string;
    icon?:                             string;
    enableStatus?:                     number;
    expireAt?:                         any;
    activeAt?:                         any;
}

