export interface ShipmentCheckpointMockData {
  shipmentCheckPointId: string;
  shipmentId: string;
  contactPerson: string | null;
  contactPhone: string | null;
  checkPoint: {
    checkPointId: string;
    checkPointCode: string;
    checkPointTitle: string;
  };
  checkPointAt: string;
  checkPointBy: {
    userAuthId: string;
    username: string;
    fullName: string;
  };
  remarkDescription: string | null;
  createdAt: string;
}

export const SHIPMENT_CHECKPOINTS_DATA: ShipmentCheckpointMockData[] = [
  // Shipment 1: a1b2c3d4-1234-5678-9abc-def012345678
  {
    shipmentCheckPointId: "301239c7-a951-4f9c-88f0-12e42144928e",
    shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678",
    contactPerson: "Ruos Sovannra",
    contactPhone: "016318810",
    checkPoint: { checkPointId: "0df7b70c-7dac-4da4-bf3a-1268efb23f91", checkPointCode: "2025002", checkPointTitle: "Confirmed" },
    checkPointAt: "2025-10-10 10:44:00",
    checkPointBy: { userAuthId: "181e2649-e46b-4cfd-9396-59727108119e", username: "administrator", fullName: "eng kyhov" },
    remarkDescription: "Initial booking confirmed",
    createdAt: "2025-10-10 10:44:00"
  },
  {
    shipmentCheckPointId: "402340d8-b062-5g0d-99g1-23f53255039f",
    shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678",
    contactPerson: "Ruos Sovannra",
    contactPhone: "016318810",
    checkPoint: { checkPointId: "1eg8c81d-8ebd-5eb5-cg4b-2379fg024g02", checkPointCode: "2025003", checkPointTitle: "In Transit" },
    checkPointAt: "2025-10-15 08:30:00",
    checkPointBy: { userAuthId: "181e2649-e46b-4cfd-9396-59727108119e", username: "administrator", fullName: "eng kyhov" },
    remarkDescription: "Cargo in transit to destination",
    createdAt: "2025-10-15 08:30:00"
  },

  // Shipment 2: b2c3d4e5-2345-6789-0bcd-ef0123456789
  {
    shipmentCheckPointId: "503451e9-c173-6h1e-00h2-34g64366140g",
    shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789",
    contactPerson: "Lim Sokchea",
    contactPhone: "012345678",
    checkPoint: { checkPointId: "0df7b70c-7dac-4da4-bf3a-1268efb23f91", checkPointCode: "2025002", checkPointTitle: "Confirmed" },
    checkPointAt: "2025-10-15 14:22:00",
    checkPointBy: { userAuthId: "292f3750-f57c-5dge-0407-60838209220f", username: "ops_manager", fullName: "Chan Dara" },
    remarkDescription: "Sea export booking confirmed",
    createdAt: "2025-10-15 14:22:00"
  },
  {
    shipmentCheckPointId: "604562f0-d284-7i2f-11i3-45h75477251h",
    shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789",
    contactPerson: "Lim Sokchea",
    contactPhone: "012345678",
    checkPoint: { checkPointId: "2fh9d92e-9fce-6fc6-dh5c-3480hg135h13", checkPointCode: "2025004", checkPointTitle: "Delivered" },
    checkPointAt: "2025-11-12 09:30:15",
    checkPointBy: { userAuthId: "292f3750-f57c-5dge-0407-60838209220f", username: "ops_manager", fullName: "Chan Dara" },
    remarkDescription: "Successfully delivered to consignee",
    createdAt: "2025-11-12 09:30:15"
  },

  // Shipment 3: c3d4e5f6-3456-7890-1cde-f01234567890
  {
    shipmentCheckPointId: "705673g1-e395-8j3g-22j4-56i86588362i",
    shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890",
    contactPerson: "Phan Rithy",
    contactPhone: "098765432",
    checkPoint: { checkPointId: "0df7b70c-7dac-4da4-bf3a-1268efb23f91", checkPointCode: "2025002", checkPointTitle: "Confirmed" },
    checkPointAt: "2025-10-20 08:15:00",
    checkPointBy: { userAuthId: "303g4861-g68d-6ehf-1518-71949310331g", username: "warehouse_staff", fullName: "Srey Pov" },
    remarkDescription: "Air export confirmed",
    createdAt: "2025-10-20 08:15:00"
  },
  {
    shipmentCheckPointId: "806784h2-f406-9k4h-33k5-67j97699473j",
    shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890",
    contactPerson: "Phan Rithy",
    contactPhone: "098765432",
    checkPoint: { checkPointId: "2fh9d92e-9fce-6fc6-dh5c-3480hg135h13", checkPointCode: "2025004", checkPointTitle: "Delivered" },
    checkPointAt: "2025-11-18 16:45:22",
    checkPointBy: { userAuthId: "303g4861-g68d-6ehf-1518-71949310331g", username: "warehouse_staff", fullName: "Srey Pov" },
    remarkDescription: "Delivered to Singapore",
    createdAt: "2025-11-18 16:45:22"
  },

  // Shipment 4: d4e5f6g7-4567-8901-2def-012345678901
  {
    shipmentCheckPointId: "907895i3-g517-0l5i-44l6-78k08700584k",
    shipmentId: "d4e5f6g7-4567-8901-2def-012345678901",
    contactPerson: "Keo Virak",
    contactPhone: "011223344",
    checkPoint: { checkPointId: "3gi0e03f-0gef-7gd7-ei6d-4591ih246i24", checkPointCode: "2025001", checkPointTitle: "Pending" },
    checkPointAt: "2025-11-01 11:00:00",
    checkPointBy: { userAuthId: "414h5972-h79e-7fig-2629-82050421442h", username: "customs_officer", fullName: "Mao Sopheak" },
    remarkDescription: "Awaiting customs clearance",
    createdAt: "2025-11-01 11:00:00"
  },

  // Shipment 5: e5f6g7h8-5678-9012-3efg-123456789012
  {
    shipmentCheckPointId: "008906j4-h628-1m6j-55m7-89l19811695l",
    shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012",
    contactPerson: "Heng Sambath",
    contactPhone: "017888999",
    checkPoint: { checkPointId: "0df7b70c-7dac-4da4-bf3a-1268efb23f91", checkPointCode: "2025002", checkPointTitle: "Confirmed" },
    checkPointAt: "2025-11-08 15:30:00",
    checkPointBy: { userAuthId: "525i6083-i80f-8gjh-3730-93161532553i", username: "branch_manager", fullName: "Rath Chanthy" },
    remarkDescription: "Express air import confirmed",
    createdAt: "2025-11-08 15:30:00"
  },
  {
    shipmentCheckPointId: "109017k5-i739-2n7k-66n8-90m20922706m",
    shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012",
    contactPerson: "Heng Sambath",
    contactPhone: "017888999",
    checkPoint: { checkPointId: "4hj1f14g-1hfg-8he8-fj7e-5602ji357j35", checkPointCode: "2025005", checkPointTitle: "Customs Clearance" },
    checkPointAt: "2025-11-15 10:05:45",
    checkPointBy: { userAuthId: "525i6083-i80f-8gjh-3730-93161532553i", username: "branch_manager", fullName: "Rath Chanthy" },
    remarkDescription: "Customs cleared successfully",
    createdAt: "2025-11-15 10:05:45"
  }
];

export function getCheckpointsByShipmentId(shipmentId: string): ShipmentCheckpointMockData[] {
  return SHIPMENT_CHECKPOINTS_DATA.filter(checkpoint => checkpoint.shipmentId === shipmentId);
}
