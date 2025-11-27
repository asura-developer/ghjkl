// Enhanced interfaces with all required fields
export interface CountrySelection {
  countryId?: string;
  countryCode?: string;
  countryShortCode?: string;
  countryTitle?: string;
}

export interface ProvinceSelection {
  provinceId?: string;
  provinceCode?: string;
  provinceShortCode?: string;
  provinceTitle?: string;
}

export interface DistrictSelection {
  districtId?: string;
  districtCode?: string;
  districtShortCode?: string;
  districtTitle?: string;
}

export interface CommuneSelection {
  communeId?: string;
  communeCode?: string;
  communeShortCode?: string;
  communeTitle?: string;
}

export interface VillageSelection {
  villageId?: string;
  villageCode?: string;
  villageShortCode?: string;
  villageTitle?: string;
}

export interface CompanySiteTypeSelection {
  companySiteTypeId?: string;
  systemSiteTypeCode?: string;
  siteTypeTitle?: string;
}

export interface LoadingSite {
  siteId?: string;
  siteCode?: string;
  siteTitle?: string;
  country?: CountrySelection;
  province?: ProvinceSelection;
  district?: DistrictSelection;
  commune?: CommuneSelection;
  village?: VillageSelection;
  contactPerson?: string;
  contactPhone?: string;
  siteType?: CompanySiteTypeSelection;
}

export interface DischargeSite {
  siteId?: string;
  siteCode?: string;
  siteTitle?: string;
  country?: CountrySelection;
  province?: ProvinceSelection;
  district?: DistrictSelection;
  commune?: CommuneSelection;
  village?: VillageSelection;
  contactPerson?: string;
  contactPhone?: string;
  siteType?: CompanySiteTypeSelection;
}

export interface ContainerSize {
  containerSizeId?: string;
  containerSizeCode?: string;
  containerSizeTitle?: string;
  uomTitle?: string;
  uomCode?: string;
  uomId?: string;
}

export interface FreightCurrency {
  currencyTitle?: string;
  currencyCode?: string;
  primaryStatus?: number;
  currencyId?: string;
}

export interface CompanyPaymentMethod {
  companyPaymentMethodId?: string;
  companyPaymentMethodCode?: string;
  paymentMethodTitle?: string;
  systemPaymentMethodCode?: string;
  systemPaymentMethodTitle?: string;
  systemPaymentMethodId?: string;
}

export interface Commodity {
  commodityId?: string;
  commodityCode?: string;
  commodityTitle?: string;
  commodityIconUrl?: string;
}

export interface ShipmentItem {
  shipmentItemId?: string;
  commodity?: Commodity;
  hsCode?: string;
  commodityRemark?: string;
  packageAmount?: number;
  pieceAmount?: number;
  totalWeight?: number;
  totalCbm?: number;
}

export interface ShipmentContainer {
  shipmentContainerId?: string;
  containerNumber?: string;
  containerSize?: ContainerSize;
  containerSealNumber?: string;
  totalPackageAmount?: number;
  totalPieceAmount?: number;
  totalWeight?: number;
  totalCbm?: number;
  shipmentItems?: ShipmentItem[];
}

export interface ShipmentData {
  shipmentId: string;
  shipmentTrackingNumber: string;
  mblNumber: string;
  hblNumber: string;
  jobNumber: string;
  blCode: string;
  invoicePackingNumber: string;
  issuedBillStatus: number;
  customer: any;
  shippingService: any;
  shippingTerm: any;
  shippingTermStatus: any;
  checkPoint: any;
  shipper: string | null;
  shipperCountry: any;
  shipperProvince: any;
  shipperDistrict: any;
  shipperCommune: any;
  shipperVillage: any;
  consignee: string | null;
  consigneeCountry: any;
  consigneeProvince: any;
  consigneeDistrict: any;
  consigneeCommune: any;
  consigneeVillage: any;

  // New fields
  notifyParty?: string;
  shippingMark?: string;
  shipmentRemark?: string;
  description?: string;
  loadingSite?: LoadingSite;
  dischargeSite?: DischargeSite;
  placeOfDeliverCountry?: CountrySelection;
  placeOfDeliverProvince?: ProvinceSelection;
  placeOfDeliverDistrict?: DistrictSelection;
  placeOfDeliverCommune?: CommuneSelection;
  placeOfDeliverVillage?: VillageSelection;
  uom?: ContainerSize;
  shipmentContainers?: ShipmentContainer[];
  freightCurrency?: FreightCurrency;
  companyPaymentMethod?: CompanyPaymentMethod;

  activeStatus: number;
  enableStatus: number;
  createdBy: any;
  createdAt: string;
  updatedBy: any;
  updatedAt: string;
}

export interface ShipmentResponse {
  success: boolean;
  code: number;
  message: string;
  error: any;
  payload: {
    data: ShipmentData[];
    total: number;
    currentPage: number;
    perPage: number;
    lastPage: number;
  };
}

export const SHIPMENT_LIST_DATA = [
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "data": [
        {
          "shipmentId": "a1b2c3d4-1234-5678-9abc-def012345678",
          "shipmentTrackingNumber": "3321648198484",
          "mblNumber": "MBL3456789s",
          "hblNumber": "HBL4567890d",
          "jobNumber": "JOB34567890",
          "blCode": "BL34567890",
          "invoicePackingNumber": "1234567890",
          "issuedBillStatus": 0,
          "notifyParty": "Cambodia Import Trading Co., Ltd",
          "shippingMark": "FRAGILE - HANDLE WITH CARE",
          "shipmentRemark": "Temperature controlled cargo",
          "description": "Electronic Components and Equipment",
          "customer": {
            "customerId": "4f880db6-3b63-4d63-9e0b-618f4822af36",
            "accountNumber": "164208",
            "username": null,
            "fullName": "Ruos Sovannra",
            "customerName": "Ruos Sovannra",
            "phoneNumber": "016318810",
            "faxNumber": null,
            "email": "vannraruos@gmail.com"
          },
          "shippingService": {
            "shippingServiceId": "11c5da91-4d58-49fa-b2e7-752e89df6e3d",
            "shippingServiceCode": "AIMP",
            "shippingServiceTitle": "Air Import"
          },
          "shippingTerm": {
            "shippingTermId": "83324785-da4b-433c-b4e1-9db622167570",
            "shippingTermCode": "CYCY",
            "shippingTermTitle": "CY-CY"
          },
          "shippingTermStatus": {
            "shippingTermStatusId": "90b2fc90-9071-43ae-ab7b-cbe96b04cf6a",
            "shippingTermStatusCode": null,
            "shippingTermStatusTitle": "FCL-FCL",
            "shippingTerm": {
              "shippingTermId": "83324785-da4b-433c-b4e1-9db622167570",
              "shippingTermCode": "CYCY",
              "shippingTermTitle": "CY-CY"
            }
          },
          "checkPoint": {
            "checkPointId": "0df7b70c-7dac-4da4-bf3a-1268efb23f91",
            "checkPointCode": "2025002",
            "checkPointTitle": "Confirmed"
          },
          "shipper": "Singapore Global Exports Pte Ltd",
          "shipperCountry": {
            "countryId": "a1b2c3d4-1111-2222-3333-444455556666",
            "countryCode": "65",
            "countryShortCode": "SG",
            "countryTitle": "Singapore"
          },
          "shipperProvince": {
            "provinceId": "b2c3d4e5-2222-3333-4444-555566667777",
            "provinceCode": "SG01",
            "provinceShortCode": "SG",
            "provinceTitle": "Singapore"
          },
          "shipperDistrict": {
            "districtId": "c3d4e5f6-3333-4444-5555-666677778888",
            "districtCode": "SGD01",
            "districtShortCode": "CBD",
            "districtTitle": "Central Business District"
          },
          "shipperCommune": null,
          "shipperVillage": null,
          "consignee": "Cambodia Import Trading Co., Ltd",
          "consigneeCountry": {
            "countryId": "db614ffd-45cf-4b67-be0b-476d893b886e",
            "countryCode": "855",
            "countryShortCode": "KH",
            "countryTitle": "Cambodia"
          },
          "consigneeProvince": {
            "provinceId": "63a5659e-8f47-4bb3-abda-47959a0b79a3",
            "provinceCode": null,
            "provinceShortCode": "PNH",
            "provinceTitle": "Phnom Penh"
          },
          "consigneeDistrict": {
            "districtId": "df7f6831-5702-42da-a538-8468344ab3d0",
            "districtCode": null,
            "districtShortCode": "7M",
            "districtTitle": "7 Makara"
          },
          "consigneeCommune": {
            "communeId": "9750e10b-df05-45e9-bcd8-aec08ed7302d",
            "communeCode": null,
            "communeShortCode": "ORS1",
            "communeTitle": "Orussey I"
          },
          "consigneeVillage": null,
          "loadingSite": {
            "siteId": "ls-001",
            "siteCode": "SGSIN001",
            "siteTitle": "Singapore Changi Airport Terminal 3",
            "country": {
              "countryId": "a1b2c3d4-1111-2222-3333-444455556666",
              "countryCode": "65",
              "countryShortCode": "SG",
              "countryTitle": "Singapore"
            },
            "province": {
              "provinceId": "b2c3d4e5-2222-3333-4444-555566667777",
              "provinceCode": "SG01",
              "provinceShortCode": "SG",
              "provinceTitle": "Singapore"
            },
            "district": {
              "districtId": "c3d4e5f6-3333-4444-5555-666677778888",
              "districtCode": "SGD01",
              "districtShortCode": "CBD",
              "districtTitle": "Central Business District"
            },
            "commune": null,
            "village": null,
            "contactPerson": "Lee Wei Ming",
            "contactPhone": "+65-9876-5432",
            "siteType": {
              "companySiteTypeId": "cst-001",
              "systemSiteTypeCode": "AIRPORT",
              "siteTypeTitle": "International Airport"
            }
          },
          "dischargeSite": {
            "siteId": "ds-001",
            "siteCode": "KHPNH001",
            "siteTitle": "Phnom Penh International Airport",
            "country": {
              "countryId": "db614ffd-45cf-4b67-be0b-476d893b886e",
              "countryCode": "855",
              "countryShortCode": "KH",
              "countryTitle": "Cambodia"
            },
            "province": {
              "provinceId": "63a5659e-8f47-4bb3-abda-47959a0b79a3",
              "provinceCode": null,
              "provinceShortCode": "PNH",
              "provinceTitle": "Phnom Penh"
            },
            "district": {
              "districtId": "df7f6831-5702-42da-a538-8468344ab3d0",
              "districtCode": null,
              "districtShortCode": "7M",
              "districtTitle": "7 Makara"
            },
            "commune": {
              "communeId": "9750e10b-df05-45e9-bcd8-aec08ed7302d",
              "communeCode": null,
              "communeShortCode": "ORS1",
              "communeTitle": "Orussey I"
            },
            "village": null,
            "contactPerson": "Sok Pisey",
            "contactPhone": "+855-12-345-678",
            "siteType": {
              "companySiteTypeId": "cst-001",
              "systemSiteTypeCode": "AIRPORT",
              "siteTypeTitle": "International Airport"
            }
          },
          "placeOfDeliverCountry": {
            "countryId": "db614ffd-45cf-4b67-be0b-476d893b886e",
            "countryCode": "855",
            "countryShortCode": "KH",
            "countryTitle": "Cambodia"
          },
          "placeOfDeliverProvince": {
            "provinceId": "63a5659e-8f47-4bb3-abda-47959a0b79a3",
            "provinceCode": null,
            "provinceShortCode": "PNH",
            "provinceTitle": "Phnom Penh"
          },
          "placeOfDeliverDistrict": {
            "districtId": "df7f6831-5702-42da-a538-8468344ab3d0",
            "districtCode": null,
            "districtShortCode": "7M",
            "districtTitle": "7 Makara"
          },
          "placeOfDeliverCommune": {
            "communeId": "9750e10b-df05-45e9-bcd8-aec08ed7302d",
            "communeCode": null,
            "communeShortCode": "ORS1",
            "communeTitle": "Orussey I"
          },
          "placeOfDeliverVillage": null,
          "uom": {
            "containerSizeId": "cs-001",
            "containerSizeCode": "20FT",
            "containerSizeTitle": "20 Feet Container",
            "uomTitle": "Cubic Meter",
            "uomCode": "CBM",
            "uomId": "uom-001"
          },
          "freightCurrency": {
            "currencyId": "cur-001",
            "currencyCode": "USD",
            "currencyTitle": "US Dollar",
            "primaryStatus": 1
          },
          "companyPaymentMethod": {
            "companyPaymentMethodId": "cpm-001",
            "companyPaymentMethodCode": "WIRE",
            "paymentMethodTitle": "Wire Transfer",
            "systemPaymentMethodCode": "BANK_TRANSFER",
            "systemPaymentMethodTitle": "Bank Transfer",
            "systemPaymentMethodId": "spm-001"
          },
          "shipmentContainers": [
            {
              "shipmentContainerId": "sc-001",
              "containerNumber": "MSCU1234567",
              "containerSize": {
                "containerSizeId": "cs-001",
                "containerSizeCode": "20FT",
                "containerSizeTitle": "20 Feet Container",
                "uomTitle": "Cubic Meter",
                "uomCode": "CBM",
                "uomId": "uom-001"
              },
              "containerSealNumber": "SL123456",
              "totalPackageAmount": 50,
              "totalPieceAmount": 500,
              "totalWeight": 15000,
              "totalCbm": 28.5,
              "shipmentItems": [
                {
                  "shipmentItemId": "si-001",
                  "commodity": {
                    "commodityId": "cmd-001",
                    "commodityCode": "ELEC",
                    "commodityTitle": "Electronic Components",
                    "commodityIconUrl": "https://example.com/icons/electronics.png"
                  },
                  "hsCode": "8542.31.00",
                  "commodityRemark": "Integrated circuits",
                  "packageAmount": 30,
                  "pieceAmount": 300,
                  "totalWeight": 9000,
                  "totalCbm": 15.5
                },
                {
                  "shipmentItemId": "si-002",
                  "commodity": {
                    "commodityId": "cmd-002",
                    "commodityCode": "COMP",
                    "commodityTitle": "Computer Equipment",
                    "commodityIconUrl": "https://example.com/icons/computers.png"
                  },
                  "hsCode": "8471.30.00",
                  "commodityRemark": "Portable computers",
                  "packageAmount": 20,
                  "pieceAmount": 200,
                  "totalWeight": 6000,
                  "totalCbm": 13.0
                }
              ]
            }
          ],
          "activeStatus": 1,
          "enableStatus": 1,
          "createdBy": {
            "userAuthId": "181e2649-e46b-4cfd-9396-59727108119e",
            "username": "administrator",
            "fullName": "eng kyhov"
          },
          "createdAt": "2025-10-10 10:44:00",
          "updatedBy": {
            "userAuthId": "181e2649-e46b-4cfd-9396-59727108119e",
            "username": "administrator",
            "fullName": "eng kyhov"
          },
          "updatedAt": "2025-11-10 11:15:38"
        },
        {
          "shipmentId": "b2c3d4e5-2345-6789-0bcd-ef0123456789",
          "shipmentTrackingNumber": "3321648198485",
          "mblNumber": "MBL3456790s",
          "hblNumber": "HBL4567891d",
          "jobNumber": "JOB34567891",
          "blCode": "BL34567891",
          "invoicePackingNumber": "1234567891",
          "issuedBillStatus": 1,
          "notifyParty": "Europe Fashion Distribution GmbH",
          "shippingMark": "THIS SIDE UP - TEXTILE PRODUCTS",
          "shipmentRemark": "Dry cargo only",
          "description": "Garment and Textile Products",
          "customer": {
            "customerId": "5f990ec7-4c74-5e74-0f1c-729f5933bf47",
            "accountNumber": "164209",
            "username": "sokchea.lim",
            "fullName": "Lim Sokchea",
            "customerName": "Lim Sokchea",
            "phoneNumber": "012345678",
            "faxNumber": "023456789",
            "email": "sokchea.lim@example.com"
          },
          "shippingService": {
            "shippingServiceId": "22d6eb02-5e69-50gb-c3f8-863f90eg7f4e",
            "shippingServiceCode": "SEEX",
            "shippingServiceTitle": "Sea Export"
          },
          "shippingTerm": {
            "shippingTermId": "94435896-eb5c-544d-c5f2-0ec733278681",
            "shippingTermCode": "DOOR",
            "shippingTermTitle": "Door-Door"
          },
          "shippingTermStatus": {
            "shippingTermStatusId": "01c3gd01-0182-54bf-bc8c-dcf07c15dg5b",
            "shippingTermStatusCode": "LCL",
            "shippingTermStatusTitle": "LCL-LCL",
            "shippingTerm": {
              "shippingTermId": "94435896-eb5c-544d-c5f2-0ec733278681",
              "shippingTermCode": "DOOR",
              "shippingTermTitle": "Door-Door"
            }
          },
          "checkPoint": {
            "checkPointId": "1eg8c81d-8ebd-5eb5-cg4b-2379fg34gc02",
            "checkPointCode": "2025003",
            "checkPointTitle": "In Transit"
          },
          "shipper": "Phnom Penh Garment Factory",
          "shipperCountry": {
            "countryId": "db614ffd-45cf-4b67-be0b-476d893b886e",
            "countryCode": "855",
            "countryShortCode": "KH",
            "countryTitle": "Cambodia"
          },
          "shipperProvince": {
            "provinceId": "63a5659e-8f47-4bb3-abda-47959a0b79a3",
            "provinceCode": null,
            "provinceShortCode": "PNH",
            "provinceTitle": "Phnom Penh"
          },
          "shipperDistrict": {
            "districtId": "e4f5g6h7-4444-5555-6666-777788889999",
            "districtCode": null,
            "districtShortCode": "CK",
            "districtTitle": "Chamkar Mon"
          },
          "shipperCommune": {
            "communeId": "f5g6h7i8-5555-6666-7777-888899990000",
            "communeCode": null,
            "communeShortCode": "TB",
            "communeTitle": "Tonle Bassac"
          },
          "shipperVillage": null,
          "consignee": "Europe Fashion Distribution GmbH",
          "consigneeCountry": {
            "countryId": "e3d9f6b2-7e4g-5b9c-0d8f-2e6g7b9c1d1f",
            "countryCode": "49",
            "countryShortCode": "DE",
            "countryTitle": "Germany"
          },
          "consigneeProvince": {
            "provinceId": "g6h7i8j9-6666-7777-8888-999900001111",
            "provinceCode": "DE-NW",
            "provinceShortCode": "NRW",
            "provinceTitle": "North Rhine-Westphalia"
          },
          "consigneeDistrict": {
            "districtId": "h7i8j9k0-7777-8888-9999-000011112222",
            "districtCode": "DUS",
            "districtShortCode": "DUS",
            "districtTitle": "Düsseldorf"
          },
          "consigneeCommune": null,
          "consigneeVillage": null,
          "loadingSite": {
            "siteId": "ls-002",
            "siteCode": "KHPNH002",
            "siteTitle": "Phnom Penh Autonomous Port",
            "country": {
              "countryId": "db614ffd-45cf-4b67-be0b-476d893b886e",
              "countryCode": "855",
              "countryShortCode": "KH",
              "countryTitle": "Cambodia"
            },
            "province": {
              "provinceId": "63a5659e-8f47-4bb3-abda-47959a0b79a3",
              "provinceCode": null,
              "provinceShortCode": "PNH",
              "provinceTitle": "Phnom Penh"
            },
            "district": {
              "districtId": "e4f5g6h7-4444-5555-6666-777788889999",
              "districtCode": null,
              "districtShortCode": "CK",
              "districtTitle": "Chamkar Mon"
            },
            "commune": {
              "communeId": "f5g6h7i8-5555-6666-7777-888899990000",
              "communeCode": null,
              "communeShortCode": "TB",
              "communeTitle": "Tonle Bassac"
            },
            "village": null,
            "contactPerson": "Heng Vutha",
            "contactPhone": "+855-23-456-789",
            "siteType": {
              "companySiteTypeId": "cst-002",
              "systemSiteTypeCode": "SEAPORT",
              "siteTypeTitle": "Sea Port"
            }
          },
          "dischargeSite": {
            "siteId": "ds-002",
            "siteCode": "DEHAM001",
            "siteTitle": "Port of Hamburg",
            "country": {
              "countryId": "e3d9f6b2-7e4g-5b9c-0d8f-2e6g7b9c1d1f",
              "countryCode": "49",
              "countryShortCode": "DE",
              "countryTitle": "Germany"
            },
            "province": {
              "provinceId": "g6h7i8j9-6666-7777-8888-999900001111",
              "provinceCode": "DE-NW",
              "provinceShortCode": "NRW",
              "provinceTitle": "North Rhine-Westphalia"
            },
            "district": {
              "districtId": "h7i8j9k0-7777-8888-9999-000011112222",
              "districtCode": "DUS",
              "districtShortCode": "DUS",
              "districtTitle": "Düsseldorf"
            },
            "commune": null,
            "village": null,
            "contactPerson": "Klaus Mueller",
            "contactPhone": "+49-40-123-4567",
            "siteType": {
              "companySiteTypeId": "cst-002",
              "systemSiteTypeCode": "SEAPORT",
              "siteTypeTitle": "Sea Port"
            }
          },
          "placeOfDeliverCountry": {
            "countryId": "e3d9f6b2-7e4g-5b9c-0d8f-2e6g7b9c1d1f",
            "countryCode": "49",
            "countryShortCode": "DE",
            "countryTitle": "Germany"
          },
          "placeOfDeliverProvince": {
            "provinceId": "g6h7i8j9-6666-7777-8888-999900001111",
            "provinceCode": "DE-NW",
            "provinceShortCode": "NRW",
            "provinceTitle": "North Rhine-Westphalia"
          },
          "placeOfDeliverDistrict": {
            "districtId": "h7i8j9k0-7777-8888-9999-000011112222",
            "districtCode": "DUS",
            "districtShortCode": "DUS",
            "districtTitle": "Düsseldorf"
          },
          "placeOfDeliverCommune": null,
          "placeOfDeliverVillage": null,
          "uom": {
            "containerSizeId": "cs-002",
            "containerSizeCode": "40HC",
            "containerSizeTitle": "40 Feet High Cube Container",
            "uomTitle": "Cubic Meter",
            "uomCode": "CBM",
            "uomId": "uom-001"
          },
          "freightCurrency": {
            "currencyId": "cur-002",
            "currencyCode": "EUR",
            "currencyTitle": "Euro",
            "primaryStatus": 0
          },
          "companyPaymentMethod": {
            "companyPaymentMethodId": "cpm-002",
            "companyPaymentMethodCode": "LC",
            "paymentMethodTitle": "Letter of Credit",
            "systemPaymentMethodCode": "LETTER_OF_CREDIT",
            "systemPaymentMethodTitle": "Letter of Credit",
            "systemPaymentMethodId": "spm-002"
          },
          "shipmentContainers": [
            {
              "shipmentContainerId": "sc-002",
              "containerNumber": "TEMU9876543",
              "containerSize": {
                "containerSizeId": "cs-002",
                "containerSizeCode": "40HC",
                "containerSizeTitle": "40 Feet High Cube Container",
                "uomTitle": "Cubic Meter",
                "uomCode": "CBM",
                "uomId": "uom-001"
              },
              "containerSealNumber": "SL987654",
              "totalPackageAmount": 120,
              "totalPieceAmount": 2400,
              "totalWeight": 22000,
              "totalCbm": 65.0,
              "shipmentItems": [
                {
                  "shipmentItemId": "si-003",
                  "commodity": {
                    "commodityId": "cmd-003",
                    "commodityCode": "TEXT",
                    "commodityTitle": "Textile and Garments",
                    "commodityIconUrl": "https://example.com/icons/textiles.png"
                  },
                  "hsCode": "6203.42.00",
                  "commodityRemark": "Men's trousers",
                  "packageAmount": 80,
                  "pieceAmount": 1600,
                  "totalWeight": 16000,
                  "totalCbm": 45.0
                },
                {
                  "shipmentItemId": "si-004",
                  "commodity": {
                    "commodityId": "cmd-004",
                    "commodityCode": "ACCS",
                    "commodityTitle": "Fashion Accessories",
                    "commodityIconUrl": "https://example.com/icons/accessories.png"
                  },
                  "hsCode": "4202.22.00",
                  "commodityRemark": "Handbags",
                  "packageAmount": 40,
                  "pieceAmount": 800,
                  "totalWeight": 6000,
                  "totalCbm": 20.0
                }
              ]
            }
          ],
          "activeStatus": 1,
          "enableStatus": 1,
          "createdBy": {
            "userAuthId": "292f3750-f57c-5dge-0407-60838209220f",
            "username": "ops_manager",
            "fullName": "Chan Dara"
          },
          "createdAt": "2025-10-15 14:22:00",
          "updatedBy": {
            "userAuthId": "292f3750-f57c-5dge-0407-60838209220f",
            "username": "ops_manager",
            "fullName": "Chan Dara"
          },
          "updatedAt": "2025-11-12 09:30:15"
        }
      ],
      "total": 2,
      "currentPage": 1,
      "perPage": 25,
      "lastPage": 1
    }
  }
];

/**
 * Utility Methods for Shipment Data
 */

/**
 * Get shipment list with pagination support
 * @param page - Current page number (default: 1)
 * @param perPage - Items per page (default: 25)
 * @returns ShipmentResponse object with paginated data
 */
export function getShipmentList(page: number = 1, perPage: number = 25): ShipmentResponse {
  const response = SHIPMENT_LIST_DATA[0];
  const allShipments = response.payload.data;

  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedData = allShipments.slice(startIndex, endIndex);
  const totalPages = Math.ceil(allShipments.length / perPage);

  return {
    success: true,
    code: 200,
    message: "Successful",
    error: null,
    payload: {
      data: paginatedData,
      total: allShipments.length,
      currentPage: page,
      perPage: perPage,
      lastPage: totalPages
    }
  };
}

/**
 * Get shipment by ID
 */
export function getShipmentById(shipmentId: string): ShipmentData | null {
  const response = SHIPMENT_LIST_DATA[0];
  const allShipments = response.payload.data;
  return allShipments.find((s: ShipmentData) => s.shipmentId === shipmentId) || null;
}

/**
 * Get shipment by tracking number
 */
export function getShipmentByTrackingNumber(trackingNumber: string): ShipmentData | null {
  const response = SHIPMENT_LIST_DATA[0];
  const allShipments = response.payload.data;
  return allShipments.find((s: ShipmentData) => s.shipmentTrackingNumber === trackingNumber) || null;
}

/**
 * Get all shipments
 */
export function getAllShipments(): ShipmentData[] {
  return SHIPMENT_LIST_DATA[0].payload.data;
}

/**
 * Search shipments by multiple criteria
 */
export function searchShipments(criteria: {
  trackingNumber?: string;
  mblNumber?: string;
  hblNumber?: string;
  jobNumber?: string;
  customerName?: string;
  checkPointTitle?: string;
  shippingServiceCode?: string;
  notifyParty?: string;
}): ShipmentData[] {
  const allShipments = getAllShipments();

  return allShipments.filter((shipment: ShipmentData) => {
    let matches = true;

    if (criteria.trackingNumber) {
      matches = matches && shipment.shipmentTrackingNumber.includes(criteria.trackingNumber);
    }
    if (criteria.mblNumber) {
      matches = matches && shipment.mblNumber.includes(criteria.mblNumber);
    }
    if (criteria.hblNumber) {
      matches = matches && shipment.hblNumber.includes(criteria.hblNumber);
    }
    if (criteria.jobNumber) {
      matches = matches && shipment.jobNumber.includes(criteria.jobNumber);
    }
    if (criteria.customerName) {
      matches = matches && shipment.customer?.customerName?.toLowerCase().includes(criteria.customerName.toLowerCase());
    }
    if (criteria.checkPointTitle) {
      matches = matches && shipment.checkPoint?.checkPointTitle?.toLowerCase().includes(criteria.checkPointTitle.toLowerCase());
    }
    if (criteria.shippingServiceCode) {
      matches = matches && shipment.shippingService?.shippingServiceCode === criteria.shippingServiceCode;
    }
    if (criteria.notifyParty) {
      matches = matches && shipment.notifyParty?.toLowerCase().includes(criteria.notifyParty.toLowerCase());
    }

    return matches;
  });
}

/**
 * Get shipments by container number
 */
export function getShipmentByContainerNumber(containerNumber: string): ShipmentData | null {
  const allShipments = getAllShipments();
  return allShipments.find((shipment: ShipmentData) =>
    shipment.shipmentContainers?.some(container =>
      container.containerNumber === containerNumber
    )
  ) || null;
}

/**
 * Get shipments by commodity code
 */
export function getShipmentsByCommodity(commodityCode: string): ShipmentData[] {
  const allShipments = getAllShipments();
  return allShipments.filter((shipment: ShipmentData) =>
    shipment.shipmentContainers?.some(container =>
      container.shipmentItems?.some(item =>
        item.commodity?.commodityCode === commodityCode
      )
    )
  );
}

/**
 * Get shipment statistics with new fields
 */
export function getShipmentStatistics() {
  const allShipments = getAllShipments();

  const stats = {
    total: allShipments.length,
    byCheckpoint: {} as Record<string, number>,
    byService: {} as Record<string, number>,
    byBillStatus: { issued: 0, notIssued: 0 },
    byCountry: {
      origins: {} as Record<string, number>,
      destinations: {} as Record<string, number>
    },
    containerStats: {
      totalContainers: 0,
      bySize: {} as Record<string, number>,
      totalWeight: 0,
      totalCbm: 0
    },
    commodityStats: {
      totalItems: 0,
      byCommodity: {} as Record<string, number>
    }
  };

  allShipments.forEach((shipment: ShipmentData) => {
    // Existing stats
    const checkpoint = shipment.checkPoint?.checkPointTitle || 'Unknown';
    stats.byCheckpoint[checkpoint] = (stats.byCheckpoint[checkpoint] || 0) + 1;

    const service = shipment.shippingService?.shippingServiceTitle || 'Unknown';
    stats.byService[service] = (stats.byService[service] || 0) + 1;

    if (shipment.issuedBillStatus === 1) {
      stats.byBillStatus.issued++;
    } else {
      stats.byBillStatus.notIssued++;
    }

    const originCountry = shipment.shipperCountry?.countryTitle || 'Unknown';
    stats.byCountry.origins[originCountry] = (stats.byCountry.origins[originCountry] || 0) + 1;

    const destCountry = shipment.consigneeCountry?.countryTitle || 'Unknown';
    stats.byCountry.destinations[destCountry] = (stats.byCountry.destinations[destCountry] || 0) + 1;

    // New container stats
    if (shipment.shipmentContainers) {
      stats.containerStats.totalContainers += shipment.shipmentContainers.length;

      shipment.shipmentContainers.forEach(container => {
        const size = container.containerSize?.containerSizeTitle || 'Unknown';
        stats.containerStats.bySize[size] = (stats.containerStats.bySize[size] || 0) + 1;

        if (container.totalWeight) stats.containerStats.totalWeight += container.totalWeight;
        if (container.totalCbm) stats.containerStats.totalCbm += container.totalCbm;

        // Commodity stats
        if (container.shipmentItems) {
          container.shipmentItems.forEach(item => {
            stats.commodityStats.totalItems++;
            const commodity = item.commodity?.commodityTitle || 'Unknown';
            stats.commodityStats.byCommodity[commodity] = (stats.commodityStats.byCommodity[commodity] || 0) + 1;
          });
        }
      });
    }
  });

  return stats;
}

/**
 * Get shipments by loading site
 */
export function getShipmentsByLoadingSite(siteCode: string): ShipmentData[] {
  const allShipments = getAllShipments();
  return allShipments.filter((s: ShipmentData) => s.loadingSite?.siteCode === siteCode);
}

/**
 * Get shipments by discharge site
 */
export function getShipmentsByDischargeSite(siteCode: string): ShipmentData[] {
  const allShipments = getAllShipments();
  return allShipments.filter((s: ShipmentData) => s.dischargeSite?.siteCode === siteCode);
}

/**
 * Sort shipments by date
 */
export function sortShipmentsByDate(order: 'asc' | 'desc' = 'desc'): ShipmentData[] {
  const allShipments = [...getAllShipments()];

  return allShipments.sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();

    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Get recent shipments
 */
export function getRecentShipments(limit: number = 10): ShipmentData[] {
  const sorted = sortShipmentsByDate('desc');
  return sorted.slice(0, limit);
}

export function getShipmentByJobNumber(jobNumber: string): ShipmentData | null {
  const response = SHIPMENT_LIST_DATA[0];
  const allShipments = response.payload.data;

  const shipment = allShipments.find(
    (s: ShipmentData) => s.jobNumber === jobNumber
  );

  return shipment || null;
}
