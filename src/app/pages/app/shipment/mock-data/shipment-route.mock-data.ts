export interface Agent {
  agentId?: string;
  agentCode?: string;
  agentName?: string;
}

export interface ShippingMethod {
  shipmentMethodId?: string;
  shipmentMethodCode?: string;
  shipmentMethodTitle?: string;
  shippingMethodCode?: string;
  shippingMethodTitle?: string;
  shippingMethodId?: string;
}

export interface LocationVillage {
  villageId?: string;
  villageCode?: string;
  villageShortCode?: string;
  villageTitle?: string;
}

export interface LocationCommune {
  communeId?: string;
  communeCode?: string;
  communeShortCode?: string;
  communeTitle?: string;
}

export interface LocationDistrict {
  districtId?: string;
  districtCode?: string;
  districtShortCode?: string;
  districtTitle?: string;
}

export interface LocationProvince {
  provinceId?: string;
  provinceCode?: string;
  provinceShortCode?: string;
  provinceTitle?: string;
}

export interface LocationCountry {
  countryId?: string;
  countryCode?: string;
  countryShortCode?: string;
  countryTitle?: string;
}

export interface ShipmentRouteMockData {
  shipmentRouteId: string;
  shipmentId: string;
  mblNumber: string;
  hblNumber: string;
  agent: Agent;
  originCountry: LocationCountry;
  originProvince: LocationProvince | null;
  originDistrict: LocationDistrict | null;
  originCommune: LocationCommune | null;
  originVillage: LocationVillage | null;
  destinationCountry: LocationCountry;
  destinationProvince: LocationProvince | null;
  destinationDistrict: LocationDistrict | null;
  destinationCommune: LocationCommune | null;
  destinationVillage: LocationVillage | null;
  carrierName: string;
  vesselName: string;
  voyageNumber: string;
  shippingMethod: ShippingMethod;
  etaAt: string;
  etdAt: string;
  orderLevel: number;
}

export const SHIPMENT_ROUTES_DATA: ShipmentRouteMockData[] = [
  // Route 1: Shipment a1b2c3d4-1234-5678-9abc-def012345678
  {
    shipmentRouteId: "route-001",
    shipmentId: "a1b2c3d4-1234-5678-9abc-def012345678",
    mblNumber: "MBL3456789s",
    hblNumber: "HBL4567890d",
    agent: {
      agentId: "agent-001",
      agentCode: "AGT001",
      agentName: "Singapore Air Cargo Services"
    },
    originCountry: {
      countryId: "a1b2c3d4-1111-2222-3333-444455556666",
      countryCode: "65",
      countryShortCode: "SG",
      countryTitle: "Singapore"
    },
    originProvince: {
      provinceId: "b2c3d4e5-2222-3333-4444-555566667777",
      provinceCode: "SG01",
      provinceShortCode: "SG",
      provinceTitle: "Singapore"
    },
    originDistrict: {
      districtId: "c3d4e5f6-3333-4444-5555-666677778888",
      districtCode: "SGD01",
      districtShortCode: "CBD",
      districtTitle: "Central Business District"
    },
    originCommune: null,
    originVillage: null,
    destinationCountry: {
      countryId: "db614ffd-45cf-4b67-be0b-476d893b886e",
      countryCode: "855",
      countryShortCode: "KH",
      countryTitle: "Cambodia"
    },
    destinationProvince: {
      provinceId: "63a5659e-8f47-4bb3-abda-47959a0b79a3",
      provinceCode: null,
      provinceShortCode: "PNH",
      provinceTitle: "Phnom Penh"
    },
    destinationDistrict: {
      districtId: "df7f6831-5702-42da-a538-8468344ab3d0",
      districtCode: null,
      districtShortCode: "7M",
      districtTitle: "7 Makara"
    },
    destinationCommune: {
      communeId: "9750e10b-df05-45e9-bcd8-aec08ed7302d",
      communeCode: null,
      communeShortCode: "ORS1",
      communeTitle: "Orussey I"
    },
    destinationVillage: null,
    carrierName: "Singapore Airlines",
    vesselName: "SQ Flight 988",
    voyageNumber: "SQ988",
    shippingMethod: {
      shippingMethodId: "3215ce7c-8f99-47dd-996a-2414f10a0eab",
      shippingMethodCode: "AIR",
      shippingMethodTitle: "Air",
      shipmentMethodId: "3215ce7c-8f99-47dd-996a-2414f10a0eab",
      shipmentMethodCode: "AIR",
      shipmentMethodTitle: "Air"
    },
    etaAt: "2025-10-15 18:00:00",
    etdAt: "2025-10-10 14:00:00",
    orderLevel: 1
  },

  // Route 2: Shipment b2c3d4e5-2345-6789-0bcd-ef0123456789
  {
    shipmentRouteId: "route-002",
    shipmentId: "b2c3d4e5-2345-6789-0bcd-ef0123456789",
    mblNumber: "MBL3456790s",
    hblNumber: "HBL4567891d",
    agent: {
      agentId: "agent-002",
      agentCode: "AGT002",
      agentName: "Maersk Shipping Agency"
    },
    originCountry: {
      countryId: "db614ffd-45cf-4b67-be0b-476d893b886e",
      countryCode: "855",
      countryShortCode: "KH",
      countryTitle: "Cambodia"
    },
    originProvince: {
      provinceId: "63a5659e-8f47-4bb3-abda-47959a0b79a3",
      provinceCode: null,
      provinceShortCode: "PNH",
      provinceTitle: "Phnom Penh"
    },
    originDistrict: {
      districtId: "e4f5g6h7-4444-5555-6666-777788889999",
      districtCode: null,
      districtShortCode: "CK",
      districtTitle: "Chamkar Mon"
    },
    originCommune: {
      communeId: "f5g6h7i8-5555-6666-7777-888899990000",
      communeCode: null,
      communeShortCode: "TB",
      communeTitle: "Tonle Bassac"
    },
    originVillage: null,
    destinationCountry: {
      countryId: "e3d9f6b2-7e4g-5b9c-0d8f-2e6g7b9c1d1f",
      countryCode: "49",
      countryShortCode: "DE",
      countryTitle: "Germany"
    },
    destinationProvince: {
      provinceId: "g6h7i8j9-6666-7777-8888-999900001111",
      provinceCode: "DE-NW",
      provinceShortCode: "NRW",
      provinceTitle: "North Rhine-Westphalia"
    },
    destinationDistrict: {
      districtId: "h7i8j9k0-7777-8888-9999-000011112222",
      districtCode: "DUS",
      districtShortCode: "DUS",
      districtTitle: "Düsseldorf"
    },
    destinationCommune: null,
    destinationVillage: null,
    carrierName: "Maersk Line",
    vesselName: "Maersk Shanghai",
    voyageNumber: "MSH456",
    shippingMethod: {
      shippingMethodId: "4326df8d-9g00-58ee-007b-3525g21b1fbc",
      shippingMethodCode: "SEA",
      shippingMethodTitle: "Sea",
      shipmentMethodId: "4326df8d-9g00-58ee-007b-3525g21b1fbc",
      shipmentMethodCode: "SEA",
      shipmentMethodTitle: "Sea"
    },
    etaAt: "2025-11-12 08:00:00",
    etdAt: "2025-10-15 16:00:00",
    orderLevel: 1
  },

  // Route 3: Shipment c3d4e5f6-3456-7890-1cde-f01234567890
  {
    shipmentRouteId: "route-003",
    shipmentId: "c3d4e5f6-3456-7890-1cde-f01234567890",
    mblNumber: "MBL3456791s",
    hblNumber: "HBL4567892d",
    agent: {
      agentId: "agent-003",
      agentCode: "AGT003",
      agentName: "ANA Cargo Handling"
    },
    originCountry: {
      countryId: "db614ffd-45cf-4b67-be0b-476d893b886e",
      countryCode: "855",
      countryShortCode: "KH",
      countryTitle: "Cambodia"
    },
    originProvince: {
      provinceId: "63a5659e-8f47-4bb3-abda-47959a0b79a3",
      provinceCode: null,
      provinceShortCode: "PNH",
      provinceTitle: "Phnom Penh"
    },
    originDistrict: {
      districtId: "e4f5g6h7-4444-5555-6666-777788889999",
      districtCode: null,
      districtShortCode: "CK",
      districtTitle: "Chamkar Mon"
    },
    originCommune: {
      communeId: "f5g6h7i8-5555-6666-7777-888899990000",
      communeCode: null,
      communeShortCode: "TB",
      communeTitle: "Tonle Bassac"
    },
    originVillage: null,
    destinationCountry: {
      countryId: "a1b2c3d4-1111-2222-3333-444455556666",
      countryCode: "65",
      countryShortCode: "SG",
      countryTitle: "Singapore"
    },
    destinationProvince: {
      provinceId: "b2c3d4e5-2222-3333-4444-555566667777",
      provinceCode: "SG01",
      provinceShortCode: "SG",
      provinceTitle: "Singapore"
    },
    destinationDistrict: {
      districtId: "i8j9k0l1-8888-9999-0000-111122223333",
      districtCode: "SGD02",
      districtShortCode: "JE",
      districtTitle: "Jurong East"
    },
    destinationCommune: null,
    destinationVillage: null,
    carrierName: "ANA Cargo",
    vesselName: "NH Flight 855",
    voyageNumber: "NH855",
    shippingMethod: {
      shippingMethodId: "3215ce7c-8f99-47dd-996a-2414f10a0eab",
      shippingMethodCode: "AIR",
      shippingMethodTitle: "Air",
      shipmentMethodId: "3215ce7c-8f99-47dd-996a-2414f10a0eab",
      shipmentMethodCode: "AIR",
      shipmentMethodTitle: "Air"
    },
    etaAt: "2025-11-18 15:00:00",
    etdAt: "2025-10-20 10:00:00",
    orderLevel: 1
  },

  // Route 4: Shipment d4e5f6g7-4567-8901-2def-012345678901
  {
    shipmentRouteId: "route-004",
    shipmentId: "d4e5f6g7-4567-8901-2def-012345678901",
    mblNumber: "MBL3456792s",
    hblNumber: "HBL4567893d",
    agent: {
      agentId: "agent-004",
      agentCode: "AGT004",
      agentName: "Vietnam Shipping Lines"
    },
    originCountry: {
      countryId: "j9k0l1m2-9999-0000-1111-222233334444",
      countryCode: "84",
      countryShortCode: "VN",
      countryTitle: "Vietnam"
    },
    originProvince: {
      provinceId: "k0l1m2n3-0000-1111-2222-333344445555",
      provinceCode: "VN-SG",
      provinceShortCode: "HCMC",
      provinceTitle: "Ho Chi Minh"
    },
    originDistrict: {
      districtId: "l1m2n3o4-1111-2222-3333-444455556666",
      districtCode: "HCMD01",
      districtShortCode: "D1",
      districtTitle: "District 1"
    },
    originCommune: null,
    originVillage: null,
    destinationCountry: {
      countryId: "db614ffd-45cf-4b67-be0b-476d893b886e",
      countryCode: "855",
      countryShortCode: "KH",
      countryTitle: "Cambodia"
    },
    destinationProvince: {
      provinceId: "m2n3o4p5-2222-3333-4444-555566667777",
      provinceCode: "KD",
      provinceShortCode: "KD",
      provinceTitle: "Kandal"
    },
    destinationDistrict: {
      districtId: "n3o4p5q6-3333-4444-5555-666677778888",
      districtCode: "TK",
      districtShortCode: "TK",
      districtTitle: "Ta Khmau"
    },
    destinationCommune: {
      communeId: "o4p5q6r7-4444-5555-6666-777788889999",
      communeCode: "PH",
      communeShortCode: "PH",
      communeTitle: "Prek Ho"
    },
    destinationVillage: null,
    carrierName: "Vietnam Shipping",
    vesselName: "Hanoi Express",
    voyageNumber: "HNX789",
    shippingMethod: {
      shippingMethodId: "4326df8d-9g00-58ee-007b-3525g21b1fbc",
      shippingMethodCode: "SEA",
      shippingMethodTitle: "Sea",
      shipmentMethodId: "4326df8d-9g00-58ee-007b-3525g21b1fbc",
      shipmentMethodCode: "SEA",
      shipmentMethodTitle: "Sea"
    },
    etaAt: "2025-11-05 12:00:00",
    etdAt: "2025-11-01 14:00:00",
    orderLevel: 1
  },

  // Route 5: Shipment e5f6g7h8-5678-9012-3efg-123456789012
  {
    shipmentRouteId: "route-005",
    shipmentId: "e5f6g7h8-5678-9012-3efg-123456789012",
    mblNumber: "MBL3456793s",
    hblNumber: "HBL4567894d",
    agent: {
      agentId: "agent-005",
      agentCode: "AGT005",
      agentName: "Korean Air Cargo"
    },
    originCountry: {
      countryId: "p5q6r7s8-5555-6666-7777-888899990000",
      countryCode: "82",
      countryShortCode: "KR",
      countryTitle: "South Korea"
    },
    originProvince: {
      provinceId: "q6r7s8t9-6666-7777-8888-999900001111",
      provinceCode: "KR-11",
      provinceShortCode: "SEL",
      provinceTitle: "Seoul"
    },
    originDistrict: {
      districtId: "r7s8t9u0-7777-8888-9999-000011112222",
      districtCode: "GN",
      districtShortCode: "GN",
      districtTitle: "Gangnam"
    },
    originCommune: null,
    originVillage: null,
    destinationCountry: {
      countryId: "db614ffd-45cf-4b67-be0b-476d893b886e",
      countryCode: "855",
      countryShortCode: "KH",
      countryTitle: "Cambodia"
    },
    destinationProvince: {
      provinceId: "s8t9u0v1-8888-9999-0000-111122223333",
      provinceCode: "SR",
      provinceShortCode: "SR",
      provinceTitle: "Siem Reap"
    },
    destinationDistrict: {
      districtId: "t9u0v1w2-9999-0000-1111-222233334444",
      districtCode: "SRC",
      districtShortCode: "SRC",
      districtTitle: "Siem Reap City"
    },
    destinationCommune: {
      communeId: "u0v1w2x3-0000-1111-2222-333344445555",
      communeCode: "SK",
      communeShortCode: "SK",
      communeTitle: "Sala Kamreuk"
    },
    destinationVillage: null,
    carrierName: "Korean Air Cargo",
    vesselName: "KE Flight 691",
    voyageNumber: "KE691",
    shippingMethod: {
      shippingMethodId: "3215ce7c-8f99-47dd-996a-2414f10a0eab",
      shippingMethodCode: "AIR",
      shippingMethodTitle: "Air",
      shipmentMethodId: "3215ce7c-8f99-47dd-996a-2414f10a0eab",
      shipmentMethodCode: "AIR",
      shipmentMethodTitle: "Air"
    },
    etaAt: "2025-11-15 09:00:00",
    etdAt: "2025-11-08 20:00:00",
    orderLevel: 1
  }
];


export function getRoutesByShipmentId(shipmentId: string): ShipmentRouteMockData[] {
  return SHIPMENT_ROUTES_DATA.filter(route => route.shipmentId === shipmentId);
}
