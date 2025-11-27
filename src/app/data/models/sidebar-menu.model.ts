
export interface SideBarMenu {

    id: string;
    code: string;
    label: string;
    link?: string;
    data?: any;
    copy_status?: number;

    icon?: string;
    componentName: string;

    badge?: any; // Object { variant, text }

    parentId?: string;
    subItems?: SideBarMenu[];

    isTitle?: boolean;
    isSubItem?: boolean;
    isLayout?: boolean;
    isMultiple?: boolean;
    isBack?: boolean;
}

