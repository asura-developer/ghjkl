// ============================================================================
// SHIPMENT CASH ADVANCE MOCK DATA
// ============================================================================

export interface CashAdvanceClearanceItem {
  item_charge_title: string;
  amount: number;
  quantity: number;
  total_amount: number;
}

export interface CashAdvanceClearanceSection {
  cash_advance_clearance_section_id: string;
  section_title: string;
  order_level: number;
  items: CashAdvanceClearanceItem[];
}

export interface CashAdvanceVoucherMockData {
  shipmentId: string;
  cash_advance: {
    cash_advance_voucher_id: string;
    cav_number: string;
    advance_title: string;
    amount: number;
    request_at: string;
    customs_clearance_at: string;
    createdBy: {
      userAuthId: string;
      username: string;
      fullName: string;
    };
    createdAt: string;
    clearance_sections: CashAdvanceClearanceSection[];
  };
}

export const CASH_ADVANCE_VOUCHERS_DATA: CashAdvanceVoucherMockData[] = [
  // Shipment 1: a1b2c3d4-1234-5678-9abc-def012345678
  {
    shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678",
    cash_advance: {
      cash_advance_voucher_id: "8b02aec8-9cb6-46d2-846a-216ae1918f48",
      cav_number: "CAV25030001",
      advance_title: "Cost Of Service",
      amount: 400.00,
      request_at: "2025-03-05T11:27:17",
      customs_clearance_at: "2025-03-05T13:27:18",
      createdBy: {
        userAuthId: "181e2649-e46b-4cfd-9396-59727108119e",
        username: "administrator",
        fullName: "eng kyhov"
      },
      createdAt: "2025-03-05T10:30:00Z",
      clearance_sections: [
        {
          cash_advance_clearance_section_id: "60d8dab2-0a51-4481-b7cf-3bc6a394822e",
          section_title: "Cost Of Service",
          order_level: 1,
          items: [
            { item_charge_title: "Customs Clearance", amount: 165.00, quantity: 1, total_amount: 165.00 },
            { item_charge_title: "Document Fee", amount: 18.75, quantity: 1, total_amount: 18.75 }
          ]
        },
        {
          cash_advance_clearance_section_id: "b17245ce-b642-41ae-aac7-28c6d9e1f37d",
          section_title: "Pay on Behalf",
          order_level: 2,
          items: [
            { item_charge_title: "LO/LO And Storage Charge", amount: 139.70, quantity: 1, total_amount: 139.70 }
          ]
        }
      ]
    }
  },
  {
    shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678",
    cash_advance: {
      cash_advance_voucher_id: "9c13bfd9-0dc7-57e3-957b-327bf2029g59",
      cav_number: "CAV25030002",
      advance_title: "Transportation Cost",
      amount: 850.00,
      request_at: "2025-03-08T09:15:30",
      customs_clearance_at: "2025-03-08T14:20:45",
      createdBy: {
        userAuthId: "181e2649-e46b-4cfd-9396-59727108119e",
        username: "administrator",
        fullName: "eng kyhov"
      },
      createdAt: "2025-03-08T08:15:00Z",
      clearance_sections: [
        {
          cash_advance_clearance_section_id: "c28356df-c753-52bf-c8d8-4cd7e405933f",
          section_title: "Transportation",
          order_level: 1,
          items: [
            { item_charge_title: "Truck Rental", amount: 500.00, quantity: 1, total_amount: 500.00 },
            { item_charge_title: "Fuel Cost", amount: 250.00, quantity: 1, total_amount: 250.00 },
            { item_charge_title: "Driver Fee", amount: 100.00, quantity: 1, total_amount: 100.00 }
          ]
        }
      ]
    }
  },

  // Shipment 2: b2c3d4e5-2345-6789-0bcd-ef0123456789
  {
    shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789",
    cash_advance: {
      cash_advance_voucher_id: "ad24cge0-1ed8-68f4-a68c-438cg3130h60",
      cav_number: "CAV25100001",
      advance_title: "Port Handling Charges",
      amount: 300.00,
      request_at: "2025-10-15T10:30:00",
      customs_clearance_at: "2025-10-15T15:45:20",
      createdBy: {
        userAuthId: "292f3750-f57c-5dge-0407-60838209220f",
        username: "ops_manager",
        fullName: "Chan Dara"
      },
      createdAt: "2025-10-15T10:00:00Z",
      clearance_sections: [
        {
          cash_advance_clearance_section_id: "d39467e0-d864-63c0-d9e9-5de8f516044g",
          section_title: "Port Operations",
          order_level: 1,
          items: [
            { item_charge_title: "Container Handling", amount: 200.00, quantity: 1, total_amount: 200.00 },
            { item_charge_title: "Port Security Fee", amount: 100.00, quantity: 1, total_amount: 100.00 }
          ]
        }
      ]
    }
  },

  // Shipment 3: c3d4e5f6-3456-7890-1cde-f01234567890
  {
    shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890",
    cash_advance: {
      cash_advance_voucher_id: "be35dhf1-2fe9-79g5-b79d-549dh4241i71",
      cav_number: "CAV25100002",
      advance_title: "Air Export Charges",
      amount: 650.00,
      request_at: "2025-10-20T08:20:10",
      customs_clearance_at: "2025-10-20T11:15:30",
      createdBy: {
        userAuthId: "303g4861-g68d-6ehf-1518-71949310331g",
        username: "warehouse_staff",
        fullName: "Srey Pov"
      },
      createdAt: "2025-10-20T09:30:00Z",
      clearance_sections: [
        {
          cash_advance_clearance_section_id: "e40578f1-e975-74d1-e0f0-6ef9g627155h",
          section_title: "Air Freight Operations",
          order_level: 1,
          items: [
            { item_charge_title: "Air Freight Fee", amount: 400.00, quantity: 1, total_amount: 400.00 },
            { item_charge_title: "Security Screening", amount: 150.00, quantity: 1, total_amount: 150.00 },
            { item_charge_title: "Documentation", amount: 100.00, quantity: 1, total_amount: 100.00 }
          ]
        }
      ]
    }
  },

  // Shipment 4: d4e5f6g7-4567-8901-2def-012345678901
  {
    shipmentId: "d4e5f6g7-4567-8901-2def-012345678901",
    cash_advance: {
      cash_advance_voucher_id: "cf46eig2-3gf0-80h6-c80e-650ei5352j82",
      cav_number: "CAV25110001",
      advance_title: "Import Documentation Fee",
      amount: 450.00,
      request_at: "2025-11-01T10:30:00",
      customs_clearance_at: "2025-11-01T15:45:20",
      createdBy: {
        userAuthId: "414h5972-h79e-7fig-2629-82050421442h",
        username: "customs_officer",
        fullName: "Mao Sopheak"
      },
      createdAt: "2025-11-01T10:00:00Z",
      clearance_sections: [
        {
          cash_advance_clearance_section_id: "f51689g2-f086-85e2-f1g1-7fg0h738266i",
          section_title: "Customs Processing",
          order_level: 1,
          items: [
            { item_charge_title: "Import Duty", amount: 250.00, quantity: 1, total_amount: 250.00 },
            { item_charge_title: "VAT", amount: 150.00, quantity: 1, total_amount: 150.00 },
            { item_charge_title: "Processing Fee", amount: 50.00, quantity: 1, total_amount: 50.00 }
          ]
        }
      ]
    }
  },

  // Shipment 5: e5f6g7h8-5678-9012-3efg-123456789012
  {
    shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012",
    cash_advance: {
      cash_advance_voucher_id: "dg57fjh3-4hg1-91i7-d91f-761fj6463k93",
      cav_number: "CAV25110002",
      advance_title: "Express Air Import",
      amount: 550.00,
      request_at: "2025-11-08T14:20:30",
      customs_clearance_at: "2025-11-08T17:10:45",
      createdBy: {
        userAuthId: "525i6083-i80f-8gjh-3730-93161532553i",
        username: "branch_manager",
        fullName: "Rath Chanthy"
      },
      createdAt: "2025-11-08T13:20:00Z",
      clearance_sections: [
        {
          cash_advance_clearance_section_id: "g62790h3-g197-96f3-g2h2-8gh1i849377j",
          section_title: "Express Services",
          order_level: 1,
          items: [
            { item_charge_title: "Express Handling", amount: 350.00, quantity: 1, total_amount: 350.00 },
            { item_charge_title: "Priority Clearance", amount: 150.00, quantity: 1, total_amount: 150.00 },
            { item_charge_title: "Rush Documentation", amount: 50.00, quantity: 1, total_amount: 50.00 }
          ]
        }
      ]
    }
  }
];

export function getCashAdvanceVouchersByShipmentId(shipmentId: string): CashAdvanceVoucherMockData[] {
  return CASH_ADVANCE_VOUCHERS_DATA.filter(data => data.shipmentId === shipmentId);
}
