
export interface MenuFunction {

    functionCode: string;
    functionMenuTitle?: string;
    icon?: string;
    data?: MenuFunction[];
    componentName: string;

    isSubItem?: boolean;
    isMultiple: boolean;
}


// "APPDHB", // App Dashboard

// "LUTADM", // Layout Admin
// "ADMDHB", // Admin Dashboard

// "LUTMGN", // Layout Manager
// "MGNDHB", // Manager Dashboard

// "LUTACC", // Layout Accounting
// "ACCDHB", // Accounting Dashboard

// "LUTSLM", // Layout Sale & Marketing
// "SLMDHB", // Sale & Marketing Dashboard

// Done "LSTCSM", // Customer

// "LSTCPN", // Company
// "LSTSBC", // Sub-Company
// Done "LSTBRN", // Branch
// Done "LSTUSR", // User
// Done "LSTROL", // Role
// Done "LSTXRL", // Extend Role

// Done "LSTCLI", // Client
// Done "LSTCRL", // Client Role
// Done "LSTCXR", // Client Extend Role
// Done "LSTCUS", // Client User
// Done "LSTCUR", // Client User Role
// Done "LSTCRX", // Client User Extend Role

// Done "LSTSLC", // Side Location
// Done "LSTBLC", // Building
// "LSTBUR", // Building Reference
// "LSTBRR", // Building Reference Registration / Check-In Check-Out

// "LSTDEV", // Device
// Done "LSTDDC", // DDC Device
// Done "LSTDML", // DDC Module
// "LSTDME", // DDC Meter
// "LSTDMO", // DDC Meter Object
// "LSTDMT", // DDC Meter Transaction
// "LSTDMS", // DDC Meter Statement
// "LSTTIS", // DDC Meter Invoice Statement