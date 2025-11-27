export interface StatementMockData {
  shipmentId: string;
  statementTypeTitle: string;
  statementTitle: string;
  quantity: number;
  amount: number;
  totalAmount: number;
  vatRate: number;
  vatAmount: number;
  grandTotalAmount: number;
  createdAt: string;
}

export const STATEMENTS_DATA: StatementMockData[] = [
  // Shipment 1: a1b2c3d4-1234-5678-9abc-def012345678
  { shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678", statementTypeTitle: "AIR FREIGHT", statementTitle: "AIR FREIGHT", quantity: 1.0, amount: 1500.0, totalAmount: 1500.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 1500.0, createdAt: "2025-10-10T12:30:00Z" },
  { shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678", statementTypeTitle: "DOCUMENTATION", statementTitle: "DOCUMENTATION FEE", quantity: 1.0, amount: 50.0, totalAmount: 50.0, vatRate: 10.0, vatAmount: 5.0, grandTotalAmount: 55.0, createdAt: "2025-10-10T12:35:00Z" },
  { shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678", statementTypeTitle: "HANDLING", statementTitle: "HANDLING FEE", quantity: 1.0, amount: 200.0, totalAmount: 200.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 200.0, createdAt: "2025-10-10T12:40:00Z" },

  // Shipment 2: b2c3d4e5-2345-6789-0bcd-ef0123456789
  { shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789", statementTypeTitle: "OCEAN FREIGHT", statementTitle: "OCEAN FREIGHT", quantity: 1.0, amount: 800.0, totalAmount: 800.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 800.0, createdAt: "2025-10-15T14:30:00Z" },
  { shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789", statementTypeTitle: "THC", statementTitle: "TERMINAL HANDLING CHARGE", quantity: 1.0, amount: 150.0, totalAmount: 150.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 150.0, createdAt: "2025-10-15T14:35:00Z" },

  // Shipment 3: c3d4e5f6-3456-7890-1cde-f01234567890
  { shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890", statementTypeTitle: "AIR FREIGHT", statementTitle: "AIR EXPORT FEE", quantity: 1.0, amount: 1000.0, totalAmount: 1000.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 1000.0, createdAt: "2025-10-20T08:20:00Z" },
  { shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890", statementTypeTitle: "CUSTOMS", statementTitle: "CUSTOMS CLEARANCE", quantity: 1.0, amount: 200.0, totalAmount: 200.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 200.0, createdAt: "2025-10-20T08:25:00Z" },

  // Shipment 4: d4e5f6g7-4567-8901-2def-012345678901
  { shipmentId: "d4e5f6g7-4567-8901-2def-012345678901", statementTypeTitle: "OCEAN FREIGHT", statementTitle: "SEA IMPORT FEE", quantity: 1.0, amount: 400.0, totalAmount: 400.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 400.0, createdAt: "2025-11-01T11:00:00Z" },
  { shipmentId: "d4e5f6g7-4567-8901-2def-012345678901", statementTypeTitle: "DOCUMENTATION", statementTitle: "DOCUMENT FEE", quantity: 1.0, amount: 50.0, totalAmount: 50.0, vatRate: 10.0, vatAmount: 5.0, grandTotalAmount: 55.0, createdAt: "2025-11-01T11:05:00Z" },

  // Shipment 5: e5f6g7h8-5678-9012-3efg-123456789012
  { shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012", statementTypeTitle: "AIR FREIGHT", statementTitle: "EXPRESS AIR IMPORT", quantity: 1.0, amount: 900.0, totalAmount: 900.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 900.0, createdAt: "2025-11-08T15:30:00Z" },
  { shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012", statementTypeTitle: "CUSTOMS", statementTitle: "CUSTOMS FEE", quantity: 1.0, amount: 200.0, totalAmount: 200.0, vatRate: 0.0, vatAmount: 0.0, grandTotalAmount: 200.0, createdAt: "2025-11-08T15:35:00Z" }
];

export function getStatementsByShipmentId(shipmentId: string): StatementMockData[] {
  return STATEMENTS_DATA.filter(statement => statement.shipmentId === shipmentId);
}

export function getTotalStatementAmount(shipmentId: string): number {
  const statements = getStatementsByShipmentId(shipmentId);
  return statements.reduce((sum, s) => sum + s.grandTotalAmount, 0);
}
