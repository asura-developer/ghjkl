export interface TabMenuItem {
    id: string,
    code: string;
    title: string;
    icon?: string;
    component?: any;
    data?: any;

    isActive?: boolean;
    isCloseable?: boolean;
    isMultiple?: boolean;
}

