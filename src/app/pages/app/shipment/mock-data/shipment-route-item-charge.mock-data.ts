export interface AgentBillItem {
  item_charge_title: string;
  amount: number;
  quantity: number;
  total_amount: number;
}

export interface PaidBillInfo {
  paid_bill_id: string;
  paid_transaction_number: string;
  transaction_ref_number: string;
  paid_actual_amount: number;
  paid_at: string;
}

export interface AgentBill {
  agent_bill_id: string;
  bill_number: string;
  bill_number_ref: string;
  agent_name: string;
  phone_number: string;
  address: string;
  issued_at: string;
  paid_status: number;
  items: AgentBillItem[];
  paid_bill: PaidBillInfo | null;
  createdBy: {
    userAuthId: string;
    username: string;
    fullName: string;
  };
  createdAt: string;
}

export interface ShipmentRouteAgentBillsMockData {
  shipmentRouteId: string;
  agent_bills: AgentBill[];
}

export const SHIPMENT_ROUTE_AGENT_BILLS_DATA: ShipmentRouteAgentBillsMockData[] = [
  // Route 1 (Shipment 1)
  {
    shipmentRouteId: "route-001",
    agent_bills: [
      {
        agent_bill_id: "8d56cb67-4b3d-4104-b236-07e40f337dd7",
        bill_number: "BL2510100001",
        bill_number_ref: "TI25-4601",
        agent_name: "Singapore Air Cargo Services",
        phone_number: "+65 6542 1234",
        address: "Singapore",
        issued_at: "2025-10-10T11:36:35",
        paid_status: 1,
        items: [
          { item_charge_title: "Air Freight", amount: 1200.0, quantity: 1, total_amount: 1200.0 },
          { item_charge_title: "Fuel Surcharge", amount: 150.0, quantity: 1, total_amount: 150.0 },
          { item_charge_title: "Security Fee", amount: 50.0, quantity: 1, total_amount: 50.0 }
        ],
        paid_bill: {
          paid_bill_id: "b562319e-5d24-4c01-8389-081610f2f0f9",
          paid_transaction_number: "PD636566249934",
          transaction_ref_number: "100FT1354950965",
          paid_actual_amount: 1400.0,
          paid_at: "2025-10-10T14:42:34"
        },
        createdBy: {
          userAuthId: "181e2649-e46b-4cfd-9396-59727108119e",
          username: "administrator",
          fullName: "eng kyhov"
        },
        createdAt: "2025-10-10T11:30:00Z"
      }
    ]
  },

  // Route 2 (Shipment 2)
  {
    shipmentRouteId: "route-002",
    agent_bills: [
      {
        agent_bill_id: "1f4a2b30-0d9a-49a2-80f2-5f5b1a8de001",
        bill_number: "BL2510150001",
        bill_number_ref: "TI25-4602",
        agent_name: "Maersk Shipping Agency",
        phone_number: "+86 10 6523 9876",
        address: "Shenzhen, China",
        issued_at: "2025-10-15T15:22:10",
        paid_status: 1,
        items: [
          { item_charge_title: "Ocean Freight", amount: 650.0, quantity: 1, total_amount: 650.0 },
          { item_charge_title: "Port Charges", amount: 100.0, quantity: 1, total_amount: 100.0 },
          { item_charge_title: "Documentation", amount: 50.0, quantity: 1, total_amount: 50.0 }
        ],
        paid_bill: {
          paid_bill_id: "c673420f-6e35-5d12-9490-192721g3g0g0",
          paid_transaction_number: "PD636566249935",
          transaction_ref_number: "200FT2465061076",
          paid_actual_amount: 800.0,
          paid_at: "2025-10-16T10:15:20"
        },
        createdBy: {
          userAuthId: "292f3750-f57c-5dge-0407-60838209220f",
          username: "ops_manager",
          fullName: "Chan Dara"
        },
        createdAt: "2025-10-15T15:00:00Z"
      }
    ]
  },

  // Route 3 (Shipment 3)
  {
    shipmentRouteId: "route-003",
    agent_bills: [
      {
        agent_bill_id: "2g5b3c41-1e0b-50b3-91g3-6g6c2b9ef112",
        bill_number: "BL2510200001",
        bill_number_ref: "TI25-4603",
        agent_name: "ANA Cargo Handling",
        phone_number: "+81 3 5432 1098",
        address: "Tokyo, Japan",
        issued_at: "2025-10-20T09:15:45",
        paid_status: 0,
        items: [
          { item_charge_title: "Air Export Fee", amount: 800.0, quantity: 1, total_amount: 800.0 },
          { item_charge_title: "Handling Charge", amount: 120.0, quantity: 1, total_amount: 120.0 }
        ],
        paid_bill: null,
        createdBy: {
          userAuthId: "303g4861-g68d-6ehf-1518-71949310331g",
          username: "warehouse_staff",
          fullName: "Srey Pov"
        },
        createdAt: "2025-10-20T09:00:00Z"
      }
    ]
  },

  // Route 4 (Shipment 4)
  {
    shipmentRouteId: "route-004",
    agent_bills: [
      {
        agent_bill_id: "3h6c4d52-2f1c-61c4-02h4-7h7d3c0fg223",
        bill_number: "BL2511010001",
        bill_number_ref: "TI25-4604",
        agent_name: "Vietnam Shipping Lines",
        phone_number: "+84 28 3876 5432",
        address: "Ho Chi Minh, Vietnam",
        issued_at: "2025-11-01T12:30:00",
        paid_status: 1,
        items: [
          { item_charge_title: "Sea Import Fee", amount: 350.0, quantity: 1, total_amount: 350.0 },
          { item_charge_title: "Terminal Fee", amount: 80.0, quantity: 1, total_amount: 80.0 }
        ],
        paid_bill: {
          paid_bill_id: "d784531g-7f46-6e23-0501-203832h4h1h1",
          paid_transaction_number: "PD636566249936",
          transaction_ref_number: "400FT3576172187",
          paid_actual_amount: 430.0,
          paid_at: "2025-11-02T08:45:15"
        },
        createdBy: {
          userAuthId: "414h5972-h79e-7fig-2629-82050421442h",
          username: "customs_officer",
          fullName: "Mao Sopheak"
        },
        createdAt: "2025-11-01T12:00:00Z"
      }
    ]
  },

  // Route 5 (Shipment 5)
  {
    shipmentRouteId: "route-005",
    agent_bills: [
      {
        agent_bill_id: "4i7d5e63-3g2d-72d5-13i5-8i8e4d1gh334",
        bill_number: "BL2511080001",
        bill_number_ref: "TI25-4605",
        agent_name: "Korean Air Cargo",
        phone_number: "+82 2 2656 7890",
        address: "Seoul, South Korea",
        issued_at: "2025-11-08T16:45:30",
        paid_status: 1,
        items: [
          { item_charge_title: "Express Air Import", amount: 750.0, quantity: 1, total_amount: 750.0 },
          { item_charge_title: "Priority Handling", amount: 100.0, quantity: 1, total_amount: 100.0 },
          { item_charge_title: "Security Screening", amount: 50.0, quantity: 1, total_amount: 50.0 }
        ],
        paid_bill: {
          paid_bill_id: "e895642h-8g57-7f34-1612-314943i5i2i2",
          paid_transaction_number: "PD636566249937",
          transaction_ref_number: "500FT4687283298",
          paid_actual_amount: 900.0,
          paid_at: "2025-11-09T09:20:45"
        },
        createdBy: {
          userAuthId: "525i6083-i80f-8gjh-3730-93161532553i",
          username: "branch_manager",
          fullName: "Rath Chanthy"
        },
        createdAt: "2025-11-08T16:30:00Z"
      }
    ]
  }
];

export function getAgentBillsByRouteId(shipmentRouteId: string): AgentBill[] {
  const entry = SHIPMENT_ROUTE_AGENT_BILLS_DATA.find(d => d.shipmentRouteId === shipmentRouteId);
  return entry ? entry.agent_bills : [];
}

export function getAgentBillById(agentBillId: string): AgentBill | undefined {
  for (const entry of SHIPMENT_ROUTE_AGENT_BILLS_DATA) {
    const found = entry.agent_bills.find(bill => bill.agent_bill_id === agentBillId);
    if (found) return found;
  }
  return undefined;
}

export function calcAgentBillTotal(agentBill: AgentBill): number {
  return agentBill.items.reduce((sum, item) => sum + item.total_amount, 0);
}
