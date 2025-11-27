import { UserAuthSelection } from "./user-auth.model";

export interface CustomerSector {
    customerSectorId?:    string;
    customerSectorCode?:  string;
    customerSectorTitle?: string;
    activeAt?:           Date;
    expireAt?:           Date;
    enableStatus?:       number;
    createdAt?:          Date;
    updatedAt?:          Date;
    createdBy?:          UserAuthSelection;
    updatedBy?:          UserAuthSelection;
}

export interface CustomerSectorSelection {
    customerSectorId?:    string;
    customerSectorCode?:  string;
    customerSectorTitle?: string;
}
