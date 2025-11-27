export interface PaymentAllocation {
  item_charge_id: string;
  amount: number;
}

export interface ReceivedPayment {
  received_payment_id: string;
  receipt_transaction_number: string;
  transaction_ref_number: string;
  transaction_ref_remark?: string;
  received_actual_amount: number;
  received_amount: number;
  received_at: string;
  allocations: PaymentAllocation[];
  shipmentId: string;
  createdBy: {
    userAuthId: string;
    username: string;
    fullName: string;
  };
  createdAt: string;
}

const PAYMENTS_DATA: ReceivedPayment[] = [
  // Shipment 1: a1b2c3d4-1234-5678-9abc-def012345678
  {
    received_payment_id: "16e1bef2-cae0-4ebf-a256-05caa6f5e318",
    receipt_transaction_number: "REC1762489055671813",
    transaction_ref_number: "100FT3858192669",
    transaction_ref_remark: "ABA Bank Transfer",
    received_actual_amount: 1755.0,
    received_amount: 1755.0,
    received_at: "2025-10-11T11:20:13Z",
    allocations: [
      { item_charge_id: "380bbfc8-5732-432b-a94c-89bd042b3c66", amount: 1500.0 },
      { item_charge_id: "bf10363e-7f47-4f75-87a6-af8319ad44ad", amount: 55.0 },
      { item_charge_id: "a1b2c3d4-0000-1111-2222-333344445555", amount: 200.0 }
    ],
    shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678",
    createdBy: {
      userAuthId: "181e2649-e46b-4cfd-9396-59727108119e",
      username: "administrator",
      fullName: "eng kyhov"
    },
    createdAt: "2025-10-11T11:20:13Z"
  },

  // Shipment 2: b2c3d4e5-2345-6789-0bcd-ef0123456789
  {
    received_payment_id: "27f2c0d3-1b9f-4c2a-9a2b-7b9d8e6f4a12",
    receipt_transaction_number: "REC1762489055672100",
    transaction_ref_number: "200FT7858199001",
    transaction_ref_remark: "ACLEDA Bank",
    received_actual_amount: 950.0,
    received_amount: 950.0,
    received_at: "2025-10-16T09:15:00Z",
    allocations: [
      { item_charge_id: "e789ijkl-2222-3333-4444-555566667777", amount: 800.0 },
      { item_charge_id: "f012mnop-3333-4444-5555-666677778888", amount: 150.0 }
    ],
    shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789",
    createdBy: {
      userAuthId: "292f3750-f57c-5dge-0407-60838209220f",
      username: "ops_manager",
      fullName: "Chan Dara"
    },
    createdAt: "2025-10-16T09:15:00Z"
  },

  // Shipment 3: c3d4e5f6-3456-7890-1cde-f01234567890
  {
    received_payment_id: "38a3d1e4-2caf-45b3-b8c3-9c0f7d8e5b23",
    receipt_transaction_number: "REC1762489055672300",
    transaction_ref_number: "300FT999888777",
    transaction_ref_remark: "Bank Transfer",
    received_actual_amount: 1200.0,
    received_amount: 1200.0,
    received_at: "2025-10-21T10:30:00Z",
    allocations: [
      { item_charge_id: "i012yzab-6666-7777-8888-999900001111", amount: 1000.0 },
      { item_charge_id: "j123cdef-7777-8888-9999-000011112222", amount: 200.0 }
    ],
    shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890",
    createdBy: {
      userAuthId: "303g4861-g68d-6ehf-1518-71949310331g",
      username: "warehouse_staff",
      fullName: "Srey Pov"
    },
    createdAt: "2025-10-21T10:30:00Z"
  },

  // Shipment 4: d4e5f6g7-4567-8901-2def-012345678901
  {
    received_payment_id: "61d6g4h7-5fdi-78e6-e1f6-2f3i0h1i8e56",
    receipt_transaction_number: "REC1762489055672400",
    transaction_ref_number: "400FT1234567890",
    transaction_ref_remark: "Canadia Bank",
    received_actual_amount: 455.0,
    received_amount: 455.0,
    received_at: "2025-11-02T13:20:15Z",
    allocations: [
      { item_charge_id: "l345klmn-9999-0000-1111-222233334444", amount: 400.0 },
      { item_charge_id: "m456opqr-0000-1111-2222-333344445555", amount: 55.0 }
    ],
    shipmentId: "d4e5f6g7-4567-8901-2def-012345678901",
    createdBy: {
      userAuthId: "414h5972-h79e-7fig-2629-82050421442h",
      username: "customs_officer",
      fullName: "Mao Sopheak"
    },
    createdAt: "2025-11-02T13:20:15Z"
  },

  // Shipment 5: e5f6g7h8-5678-9012-3efg-123456789012
  {
    received_payment_id: "83f8i6j9-7hfk-90g8-g3h8-4h5k2j3k0g78",
    receipt_transaction_number: "REC1762489055672600",
    transaction_ref_number: "500FT5678901234",
    transaction_ref_remark: "ABA - Express Payment",
    received_actual_amount: 1100.0,
    received_amount: 1100.0,
    received_at: "2025-11-09T11:30:00Z",
    allocations: [
      { item_charge_id: "o678wxyz-2222-3333-4444-555566667777", amount: 900.0 },
      { item_charge_id: "p789abcd-3333-4444-5555-666677778888", amount: 200.0 }
    ],
    shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012",
    createdBy: {
      userAuthId: "525i6083-i80f-8gjh-3730-93161532553i",
      username: "branch_manager",
      fullName: "Rath Chanthy"
    },
    createdAt: "2025-11-09T11:30:00Z"
  }
];

export function getPaymentsByShipmentId(shipmentId: string): ReceivedPayment[] {
  return PAYMENTS_DATA.filter(p => p.shipmentId === shipmentId);
}

export function getReceivedPaymentById(id: string): ReceivedPayment | undefined { return PAYMENTS_DATA.find(p => p.received_payment_id === id); }

export function getTotalReceivedAmountByShipmentId(shipmentId: string): number {
  const payments = getPaymentsByShipmentId(shipmentId);
  return payments.reduce((total, payment) => total + payment.received_actual_amount, 0);
}
