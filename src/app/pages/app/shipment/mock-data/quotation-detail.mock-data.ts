// Quotation detail data interfaces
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

export interface User {
  userAuthId: string;
  username: string;
  fullName: string;
}

export interface Customer {
  customerId: string;
  accountNumber: string;
  username: string | null;
  fullName: string;
  customerName: string;
  phoneNumber: string;
  faxNumber: string | null;
  email: string;
}

export interface Currency {
  currencyId: string;
  currencyCode: string;
  currencySymbol: string;
  currencyTitle: string;
}

export interface ChargeableOption {
  chargeableOptionId: string;
  chargeableOptionCode: string;
  chargeableOptionTitle: string;
}

export interface ShippingMethod {
  shippingMethodId: string;
  shippingMethodCode: string;
  shippingMethodTitle: string;
}

export interface ShippingServiceOption {
  shippingServiceOptionId: string;
  shippingMethod: ShippingMethod;
}

export interface ShippingService {
  shippingServiceId: string;
  shippingServiceCode: string;
  shippingServiceTitle: string;
  shippingServiceOptions: ShippingServiceOption[];
}

export interface QuotationInvoiceStatement {
  quotationInvoiceStatementId: string;
  invoiceStatementTitle: string;
  invoiceStatementType: string | null;
  chargeableOption: ChargeableOption;
  quantity: number;
  amount: number;
  amountUsd: number;
  totalAmount: number;
  totalAmountUsd: number;
  vatRate: number;
  vatAmount: number;
  vatAmountUsd: number;
  grandTotalAmount: number;
  grandTotalAmountUsd: number;
}

export interface QuotationReimbursementStatement {
  quotationReimbursementStatementId: string;
  reimbursementStatementTitle: string;
  reimbursementStatementType: string | null;
  chargeableOption: ChargeableOption;
  quantity: number;
  amountUsd: number;
  amount: number;
  totalAmount: number;
  totalAmountUsd: number;
  vatRate: number;
  vatAmount: number;
  vatAmountUsd: number;
  grandTotalAmount: number;
  grandTotalAmountUsd: number;
}

export interface QuotationSection {
  quotationSectionId: string;
  sectionTitle: string;
  quotationInvoiceStatements: QuotationInvoiceStatement[];
  quotationReimbursementStatements: QuotationReimbursementStatement[];
}

export interface QuotationDetailPayload {
  masterQuotationId: string;
  masterQuotationNumber: string;
  customer: Customer;
  masterQuoteId: string;
  masterQuoteNumber: string;
  customerName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  customerAddress: string;
  customerPosition: string;
  shippingService: ShippingService;
  originCountry: LocationCountry | null;
  originProvince: LocationProvince | null;
  originDistrict: LocationDistrict | null;
  originCommune: LocationCommune | null;
  originVillage: LocationVillage | null;
  destinationCountry: LocationCountry | null;
  destinationProvince: LocationProvince | null;
  destinationDistrict: LocationDistrict | null;
  destinationCommune: LocationCommune | null;
  destinationVillage: LocationVillage | null;
  currency: Currency;
  vatRate: number;
  vatAmount: number;
  awardedStatus: number;
  quotationRemark: string | null;
  paymentTermSecond: string | null;
  quotationCommodities: any[];
  quotationSections: QuotationSection[];
  enableStatus: number;
  createdBy: User;
  createdAt: string;
  updatedBy: User | null;
  updatedAt: string | null;
}

export interface QuotationDetailResponse {
  success: boolean;
  code: number;
  message: string;
  error: any;
  payload: QuotationDetailPayload;
}

// Mock data
export const QUOTATION_DETAIL_DATA: QuotationDetailResponse[] = [
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "masterQuotationId": "a3661332-2c05-4db6-ab61-488a8f37c004",
      "masterQuotationNumber": "FWF677605940",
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
      "masterQuoteId": "fghjk9652a35sd654",
      "masterQuoteNumber": "QT8452585644",
      "customerName": "Ruos Sovannra",
      "contactName": "Ruos Sovannra",
      "contactPhone": "016318810",
      "contactEmail": "vannraruos@gmail.com",
      "customerAddress": "4\nSaint 454",
      "customerPosition": "IT officer",
      "shippingService": {
        "shippingServiceId": "c09fa291-5531-40bd-8333-e8fbc7c5cb4d",
        "shippingServiceCode": "DOME",
        "shippingServiceTitle": "Domestic",
        "shippingServiceOptions": [
          {
            "shippingServiceOptionId": "87e264ca-aafa-4f86-accb-e7c36c37ee82",
            "shippingMethod": {
              "shippingMethodId": "2141602f-0717-4603-bbfa-d892e2acb9fe",
              "shippingMethodCode": "DOM",
              "shippingMethodTitle": "Domestic"
            }
          }
        ]
      },
      "originCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "originProvince": {
        "provinceId": "p1",
        "provinceCode": "PP",
        "provinceShortCode": "PP",
        "provinceTitle": "Phnom Penh"
      },
      "originDistrict": {
        "districtId": "d1",
        "districtCode": "CHA",
        "districtShortCode": "CHA",
        "districtTitle": "Chamkar Mon"
      },
      "originCommune": null,
      "originVillage": null,
      "destinationCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "destinationProvince": {
        "provinceId": "p2",
        "provinceCode": "KPS",
        "provinceShortCode": "KPS",
        "provinceTitle": "Kampong Speu"
      },
      "destinationDistrict": {
        "districtId": "d2",
        "districtCode": "KPS-01",
        "districtShortCode": "KPS1",
        "districtTitle": "Chbar Mon"
      },
      "destinationCommune": null,
      "destinationVillage": null,
      "currency": {
        "currencyId": "b1fc53ab-a2b7-41a9-afca-0c6d6760c111",
        "currencyCode": "USD",
        "currencySymbol": "$",
        "currencyTitle": "US Dollar"
      },
      "vatRate": 0.0,
      "vatAmount": 2.0,
      "awardedStatus": 0,
      "quotationRemark": null,
      "paymentTermSecond": null,
      "quotationCommodities": [],
      "quotationSections": [
        {
          "quotationSectionId": "fca572c1-1794-4960-9b3f-c1c9a075f39d",
          "sectionTitle": "Cambodia local charged",
          "quotationInvoiceStatements": [
            {
              "quotationInvoiceStatementId": "0e7990e8-5c45-4dc8-bb95-45cee15e4853",
              "invoiceStatementTitle": "CUSTOM DECLARATION FEE",
              "invoiceStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "c1ce59e7-39a3-4421-9d9f-bbad2356922b",
                "chargeableOptionCode": "CBM",
                "chargeableOptionTitle": "CBM"
              },
              "quantity": 2.0,
              "amount": 10.0,
              "amountUsd": 10.0,
              "totalAmount": 20.0,
              "totalAmountUsd": 20.0,
              "vatRate": 10.0,
              "vatAmount": 2.0,
              "vatAmountUsd": 2.0,
              "grandTotalAmount": 22.0,
              "grandTotalAmountUsd": 22.0
            }
          ],
          "quotationReimbursementStatements": [
            {
              "quotationReimbursementStatementId": "047605c6-481a-4225-a1e8-363b6f4a94b7",
              "reimbursementStatementTitle": "CUSTOM DECLARATION FEE",
              "reimbursementStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "c1ce59e7-39a3-4421-9d9f-bbad2356922b",
                "chargeableOptionCode": "CBM",
                "chargeableOptionTitle": "CBM"
              },
              "quantity": 1.0,
              "amountUsd": 10.0,
              "amount": 10.0,
              "totalAmount": 10.0,
              "totalAmountUsd": 10.0,
              "vatRate": 0.0,
              "vatAmount": 0.0,
              "vatAmountUsd": 0.0,
              "grandTotalAmount": 10.0,
              "grandTotalAmountUsd": 10.0
            }
          ]
        }
      ],
      "enableStatus": 1,
      "createdBy": {
        "userAuthId": "181e2649-e46b-4cfd-9396-59727108119e",
        "username": "administrator",
        "fullName": "eng kyhov"
      },
      "createdAt": "2025-09-15 09:23:50",
      "updatedBy": null,
      "updatedAt": null
    }
  },
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "masterQuotationId": "b4772443-3d16-5ec7-bc72-599b9g48d115",
      "masterQuotationNumber": "FWF677605941",
      "customer": {
        "customerId": "5f990ec7-4c74-5e74-0f1c-729f5933bf47",
        "accountNumber": "164209",
        "username": null,
        "fullName": "Chan Sokha",
        "customerName": "Chan Sokha",
        "phoneNumber": "012345678",
        "faxNumber": null,
        "email": "sokha.chan@example.com"
      },
      "masterQuoteId": "abc123def456ghi789",
      "masterQuoteNumber": "QT8452585645",
      "customerName": "Chan Sokha",
      "contactName": "Chan Sokha",
      "contactPhone": "012345678",
      "contactEmail": "sokha.chan@example.com",
      "customerAddress": "15\nStreet 271",
      "customerPosition": "Manager",
      "shippingService": {
        "shippingServiceId": "d10gb302-6642-51ce-9444-f9gcd8d6dc5e",
        "shippingServiceCode": "INTL",
        "shippingServiceTitle": "International",
        "shippingServiceOptions": [
          {
            "shippingServiceOptionId": "98f375db-bbfb-5g97-bddc-f8d47d48ff93",
            "shippingMethod": {
              "shippingMethodId": "3252713g-1828-5714-ccgb-e903f3bdc0gf",
              "shippingMethodCode": "AIR",
              "shippingMethodTitle": "Air Freight"
            }
          }
        ]
      },
      "originCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "originProvince": {
        "provinceId": "p1",
        "provinceCode": "PP",
        "provinceShortCode": "PP",
        "provinceTitle": "Phnom Penh"
      },
      "originDistrict": {
        "districtId": "d3",
        "districtCode": "DAU",
        "districtShortCode": "DAU",
        "districtTitle": "Daun Penh"
      },
      "originCommune": null,
      "originVillage": null,
      "destinationCountry": {
        "countryId": "c2",
        "countryCode": "TH",
        "countryShortCode": "THA",
        "countryTitle": "Thailand"
      },
      "destinationProvince": {
        "provinceId": "p3",
        "provinceCode": "BKK",
        "provinceShortCode": "BKK",
        "provinceTitle": "Bangkok"
      },
      "destinationDistrict": {
        "districtId": "d4",
        "districtCode": "BKK-01",
        "districtShortCode": "BKK1",
        "districtTitle": "Phra Nakhon"
      },
      "destinationCommune": null,
      "destinationVillage": null,
      "currency": {
        "currencyId": "b1fc53ab-a2b7-41a9-afca-0c6d6760c111",
        "currencyCode": "USD",
        "currencySymbol": "$",
        "currencyTitle": "US Dollar"
      },
      "vatRate": 10.0,
      "vatAmount": 15.0,
      "awardedStatus": 1,
      "quotationRemark": "Express shipping required",
      "paymentTermSecond": "30 days",
      "quotationCommodities": [],
      "quotationSections": [
        {
          "quotationSectionId": "gdb683d2-2805-5071-a4g0-d2d0b186g40e",
          "sectionTitle": "International shipping charges",
          "quotationInvoiceStatements": [
            {
              "quotationInvoiceStatementId": "1f8a01f9-6d56-5ed9-cc06-56dff26f5964",
              "invoiceStatementTitle": "AIR FREIGHT CHARGE",
              "invoiceStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "d2df60f8-40b4-5532-0e0g-ccbe3467a33c",
                "chargeableOptionCode": "KG",
                "chargeableOptionTitle": "Kilogram"
              },
              "quantity": 50.0,
              "amount": 3.0,
              "amountUsd": 3.0,
              "totalAmount": 150.0,
              "totalAmountUsd": 150.0,
              "vatRate": 10.0,
              "vatAmount": 15.0,
              "vatAmountUsd": 15.0,
              "grandTotalAmount": 165.0,
              "grandTotalAmountUsd": 165.0
            }
          ],
          "quotationReimbursementStatements": []
        }
      ],
      "enableStatus": 1,
      "createdBy": {
        "userAuthId": "292f3750-f57c-5dge-a407-60838219220f",
        "username": "sales_rep",
        "fullName": "Lim Dara"
      },
      "createdAt": "2025-10-01 14:30:15",
      "updatedBy": null,
      "updatedAt": null
    }
  },
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "masterQuotationId": "c5883554-4e27-6fd8-cd83-600c0h59e226",
      "masterQuotationNumber": "FWF677605942",
      "customer": {
        "customerId": "6g001fd8-5d85-6f85-1g2d-830g6044cg58",
        "accountNumber": "164210",
        "username": null,
        "fullName": "Nguyen Van Minh",
        "customerName": "Nguyen Van Minh",
        "phoneNumber": "098765432",
        "faxNumber": null,
        "email": "minh.nguyen@example.com"
      },
      "masterQuoteId": "xyz789uvw456rst123",
      "masterQuoteNumber": "QT8452585646",
      "customerName": "Nguyen Van Minh",
      "contactName": "Nguyen Van Minh",
      "contactPhone": "098765432",
      "contactEmail": "minh.nguyen@example.com",
      "customerAddress": "22\nStreet 308",
      "customerPosition": "Procurement Officer",
      "shippingService": {
        "shippingServiceId": "e21hc413-7753-62df-a555-g0hde9e7ed6f",
        "shippingServiceCode": "SEA",
        "shippingServiceTitle": "Sea Freight",
        "shippingServiceOptions": [
          {
            "shippingServiceOptionId": "a9g486ec-ccgc-6h08-ceec-g9e58e59gg04",
            "shippingMethod": {
              "shippingMethodId": "4363824h-2939-6825-ddgc-f014g4cee1hg",
              "shippingMethodCode": "FCL",
              "shippingMethodTitle": "Full Container Load"
            }
          }
        ]
      },
      "originCountry": {
        "countryId": "c3",
        "countryCode": "VN",
        "countryShortCode": "VNM",
        "countryTitle": "Vietnam"
      },
      "originProvince": {
        "provinceId": "p4",
        "provinceCode": "HCM",
        "provinceShortCode": "HCM",
        "provinceTitle": "Ho Chi Minh"
      },
      "originDistrict": {
        "districtId": "d5",
        "districtCode": "HCM-01",
        "districtShortCode": "HCM1",
        "districtTitle": "District 1"
      },
      "originCommune": null,
      "originVillage": null,
      "destinationCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "destinationProvince": {
        "provinceId": "p5",
        "provinceCode": "KOS",
        "provinceShortCode": "KOS",
        "provinceTitle": "Sihanoukville"
      },
      "destinationDistrict": {
        "districtId": "d6",
        "districtCode": "KOS-01",
        "districtShortCode": "KOS1",
        "districtTitle": "Mittakpheap"
      },
      "destinationCommune": null,
      "destinationVillage": null,
      "currency": {
        "currencyId": "b1fc53ab-a2b7-41a9-afca-0c6d6760c111",
        "currencyCode": "USD",
        "currencySymbol": "$",
        "currencyTitle": "US Dollar"
      },
      "vatRate": 10.0,
      "vatAmount": 120.0,
      "awardedStatus": 0,
      "quotationRemark": "Container shipment",
      "paymentTermSecond": "45 days",
      "quotationCommodities": [],
      "quotationSections": [
        {
          "quotationSectionId": "hec794e3-3916-6182-b5h1-e3e1c297h51f",
          "sectionTitle": "Sea freight charges",
          "quotationInvoiceStatements": [
            {
              "quotationInvoiceStatementId": "2g9b12ga-7e67-6fea-dd17-67egg37g6075",
              "invoiceStatementTitle": "CONTAINER SHIPPING FEE",
              "invoiceStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "e3eg71g9-51c5-6643-1f1h-ddcf4578b44d",
                "chargeableOptionCode": "CONT",
                "chargeableOptionTitle": "Container"
              },
              "quantity": 1.0,
              "amount": 1200.0,
              "amountUsd": 1200.0,
              "totalAmount": 1200.0,
              "totalAmountUsd": 1200.0,
              "vatRate": 10.0,
              "vatAmount": 120.0,
              "vatAmountUsd": 120.0,
              "grandTotalAmount": 1320.0,
              "grandTotalAmountUsd": 1320.0
            }
          ],
          "quotationReimbursementStatements": [
            {
              "quotationReimbursementStatementId": "158a16hb-592b-7226-e2f9-474hh48h7186",
              "reimbursementStatementTitle": "PORT HANDLING FEE",
              "reimbursementStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "e3eg71g9-51c5-6643-1f1h-ddcf4578b44d",
                "chargeableOptionCode": "CONT",
                "chargeableOptionTitle": "Container"
              },
              "quantity": 1.0,
              "amountUsd": 200.0,
              "amount": 200.0,
              "totalAmount": 200.0,
              "totalAmountUsd": 200.0,
              "vatRate": 0.0,
              "vatAmount": 0.0,
              "vatAmountUsd": 0.0,
              "grandTotalAmount": 200.0,
              "grandTotalAmountUsd": 200.0
            }
          ]
        }
      ],
      "enableStatus": 1,
      "createdBy": {
        "userAuthId": "3a3g4861-g68d-6egf-b518-71949330331g",
        "username": "operations",
        "fullName": "Sok Pisey"
      },
      "createdAt": "2025-10-10 11:45:30",
      "updatedBy": null,
      "updatedAt": null
    }
  },
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "masterQuotationId": "d6994665-5f38-7ge9-de94-711d1i60f337",
      "masterQuotationNumber": "FWF677605943",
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
      "masterQuoteId": "mno456pqr789stu012",
      "masterQuoteNumber": "QT8452585647",
      "customerName": "Ruos Sovannra",
      "contactName": "Ruos Sovannra",
      "contactPhone": "016318810",
      "contactEmail": "vannraruos@gmail.com",
      "customerAddress": "4\nSaint 454",
      "customerPosition": "IT officer",
      "shippingService": {
        "shippingServiceId": "f32id524-8864-73eg-b666-h1ief0f8fe7g",
        "shippingServiceCode": "DOME",
        "shippingServiceTitle": "Domestic",
        "shippingServiceOptions": [
          {
            "shippingServiceOptionId": "b0h597fd-ddhd-7i19-dffd-h0f69f60hh15",
            "shippingMethod": {
              "shippingMethodId": "5474935i-3a4a-7936-eehd-g125h5dff2ih",
              "shippingMethodCode": "DOM",
              "shippingMethodTitle": "Domestic"
            }
          }
        ]
      },
      "originCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "originProvince": {
        "provinceId": "p1",
        "provinceCode": "PP",
        "provinceShortCode": "PP",
        "provinceTitle": "Phnom Penh"
      },
      "originDistrict": {
        "districtId": "d7",
        "districtCode": "TOU",
        "districtShortCode": "TOU",
        "districtTitle": "Tuol Kouk"
      },
      "originCommune": {
        "communeId": "com1",
        "communeCode": "TOU-01",
        "communeShortCode": "TOU01",
        "communeTitle": "Boeung Kak Ti Muoy"
      },
      "originVillage": null,
      "destinationCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "destinationProvince": {
        "provinceId": "p6",
        "provinceCode": "SRP",
        "provinceShortCode": "SRP",
        "provinceTitle": "Siem Reap"
      },
      "destinationDistrict": {
        "districtId": "d8",
        "districtCode": "SRP-01",
        "districtShortCode": "SRP1",
        "districtTitle": "Siem Reap"
      },
      "destinationCommune": {
        "communeId": "com2",
        "communeCode": "SRP-01-01",
        "communeShortCode": "SRP0101",
        "communeTitle": "Sala Kamraeuk"
      },
      "destinationVillage": null,
      "currency": {
        "currencyId": "b1fc53ab-a2b7-41a9-afca-0c6d6760c111",
        "currencyCode": "USD",
        "currencySymbol": "$",
        "currencyTitle": "US Dollar"
      },
      "vatRate": 10.0,
      "vatAmount": 5.0,
      "awardedStatus": 1,
      "quotationRemark": "Standard delivery",
      "paymentTermSecond": "15 days",
      "quotationCommodities": [],
      "quotationSections": [
        {
          "quotationSectionId": "ifd8a5f4-4a27-7293-c6i2-f4f2d308i62g",
          "sectionTitle": "Local delivery charges",
          "quotationInvoiceStatements": [
            {
              "quotationInvoiceStatementId": "3h0c23hc-8f78-7gfb-ee28-78fhh48h7286",
              "invoiceStatementTitle": "LOCAL DELIVERY FEE",
              "invoiceStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "f4fh82ha-62d6-7754-2g2i-edef5689c55e",
                "chargeableOptionCode": "TRIP",
                "chargeableOptionTitle": "Per Trip"
              },
              "quantity": 1.0,
              "amount": 50.0,
              "amountUsd": 50.0,
              "totalAmount": 50.0,
              "totalAmountUsd": 50.0,
              "vatRate": 10.0,
              "vatAmount": 5.0,
              "vatAmountUsd": 5.0,
              "grandTotalAmount": 55.0,
              "grandTotalAmountUsd": 55.0
            }
          ],
          "quotationReimbursementStatements": []
        }
      ],
      "enableStatus": 1,
      "createdBy": {
        "userAuthId": "4b4h5972-h79e-7fhg-c629-82a5a441442h",
        "username": "admin_user",
        "fullName": "Chea Ratha"
      },
      "createdAt": "2025-10-15 08:15:45",
      "updatedBy": null,
      "updatedAt": null
    }
  },
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "masterQuotationId": "e7aa5776-6g49-8hf0-ef05-822e2j71g448",
      "masterQuotationNumber": "FWF677605944",
      "customer": {
        "customerId": "5f990ec7-4c74-5e74-0f1c-729f5933bf47",
        "accountNumber": "164209",
        "username": null,
        "fullName": "Chan Sokha",
        "customerName": "Chan Sokha",
        "phoneNumber": "012345678",
        "faxNumber": null,
        "email": "sokha.chan@example.com"
      },
      "masterQuoteId": "jkl345mno678pqr901",
      "masterQuoteNumber": "QT8452585648",
      "customerName": "Chan Sokha",
      "contactName": "Chan Sokha",
      "contactPhone": "012345678",
      "contactEmail": "sokha.chan@example.com",
      "customerAddress": "15\nStreet 271",
      "customerPosition": "Manager",
      "shippingService": {
        "shippingServiceId": "g43je635-9975-84fh-c777-i2jfg1g9gf8h",
        "shippingServiceCode": "EXPR",
        "shippingServiceTitle": "Express",
        "shippingServiceOptions": [
          {
            "shippingServiceOptionId": "c1i6a8ge-eeie-8j20-eggf-i1g70g71ii26",
            "shippingMethod": {
              "shippingMethodId": "6585a46j-4b5b-8a47-ffie-h236i6egg3ji",
              "shippingMethodCode": "EXP",
              "shippingMethodTitle": "Express Delivery"
            }
          }
        ]
      },
      "originCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "originProvince": {
        "provinceId": "p1",
        "provinceCode": "PP",
        "provinceShortCode": "PP",
        "provinceTitle": "Phnom Penh"
      },
      "originDistrict": {
        "districtId": "d9",
        "districtCode": "SEN",
        "districtShortCode": "SEN",
        "districtTitle": "Sen Sok"
      },
      "originCommune": null,
      "originVillage": null,
      "destinationCountry": {
        "countryId": "c4",
        "countryCode": "SG",
        "countryShortCode": "SGP",
        "countryTitle": "Singapore"
      },
      "destinationProvince": {
        "provinceId": "p7",
        "provinceCode": "SG",
        "provinceShortCode": "SG",
        "provinceTitle": "Singapore"
      },
      "destinationDistrict": {
        "districtId": "d10",
        "districtCode": "SG-01",
        "districtShortCode": "SG01",
        "districtTitle": "Central"
      },
      "destinationCommune": null,
      "destinationVillage": null,
      "currency": {
        "currencyId": "b1fc53ab-a2b7-41a9-afca-0c6d6760c111",
        "currencyCode": "USD",
        "currencySymbol": "$",
        "currencyTitle": "US Dollar"
      },
      "vatRate": 10.0,
      "vatAmount": 25.0,
      "awardedStatus": 0,
      "quotationRemark": "Priority handling",
      "paymentTermSecond": "7 days",
      "quotationCommodities": [],
      "quotationSections": [
        {
          "quotationSectionId": "jge9b6g5-5b38-8304-d7j3-g5g3e419j73h",
          "sectionTitle": "Express shipping charges",
          "quotationInvoiceStatements": [
            {
              "quotationInvoiceStatementId": "4i1d34id-9g89-8hgc-ff39-89gii59i8397",
              "invoiceStatementTitle": "EXPRESS SHIPPING FEE",
              "invoiceStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "g5gi93ib-73e7-8865-3h3j-fefg6790d66f",
                "chargeableOptionCode": "KG",
                "chargeableOptionTitle": "Kilogram"
              },
              "quantity": 25.0,
              "amount": 10.0,
              "amountUsd": 10.0,
              "totalAmount": 250.0,
              "totalAmountUsd": 250.0,
              "vatRate": 10.0,
              "vatAmount": 25.0,
              "vatAmountUsd": 25.0,
              "grandTotalAmount": 275.0,
              "grandTotalAmountUsd": 275.0
            }
          ],
          "quotationReimbursementStatements": [
            {
              "quotationReimbursementStatementId": "269e27je-603c-9337-f3ga-585jj60j9408",
              "reimbursementStatementTitle": "CUSTOMS CLEARANCE",
              "reimbursementStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "g5gi93ib-73e7-8865-3h3j-fefg6790d66f",
                "chargeableOptionCode": "DOC",
                "chargeableOptionTitle": "Document"
              },
              "quantity": 1.0,
              "amountUsd": 35.0,
              "amount": 35.0,
              "totalAmount": 35.0,
              "totalAmountUsd": 35.0,
              "vatRate": 0.0,
              "vatAmount": 0.0,
              "vatAmountUsd": 0.0,
              "grandTotalAmount": 35.0,
              "grandTotalAmountUsd": 35.0
            }
          ]
        }
      ],
      "enableStatus": 1,
      "createdBy": {
        "userAuthId": "5c5i6a83-i80f-8gih-d730-93b6b552553i",
        "username": "sales_manager",
        "fullName": "Pich Sothea"
      },
      "createdAt": "2025-10-20 16:20:10",
      "updatedBy": null,
      "updatedAt": null
    }
  },
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "masterQuotationId": "f8bb6887-7h50-9ig1-fg16-933f3k82h559",
      "masterQuotationNumber": "FWF677605945",
      "customer": {
        "customerId": "6g001fd8-5d85-6f85-1g2d-830g6044cg58",
        "accountNumber": "164210",
        "username": null,
        "fullName": "Nguyen Van Minh",
        "customerName": "Nguyen Van Minh",
        "phoneNumber": "098765432",
        "faxNumber": null,
        "email": "minh.nguyen@example.com"
      },
      "masterQuoteId": "def234ghi567jkl890",
      "masterQuoteNumber": "QT8452585649",
      "customerName": "Nguyen Van Minh",
      "contactName": "Nguyen Van Minh",
      "contactPhone": "098765432",
      "contactEmail": "minh.nguyen@example.com",
      "customerAddress": "22\nStreet 308",
      "customerPosition": "Procurement Officer",
      "shippingService": {
        "shippingServiceId": "h54kf746-aa86-95gi-d888-j3kgh2h0hg9i",
        "shippingServiceCode": "DOME",
        "shippingServiceTitle": "Domestic",
        "shippingServiceOptions": [
          {
            "shippingServiceOptionId": "d2j7b9hf-ffjf-9k31-fhhg-j2h81h82jj37",
            "shippingMethod": {
              "shippingMethodId": "7696b57k-5c6c-9b58-ggjf-i347j7fhh4kj",
              "shippingMethodCode": "STD",
              "shippingMethodTitle": "Standard"
            }
          }
        ]
      },
      "originCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "originProvince": {
        "provinceId": "p1",
        "provinceCode": "PP",
        "provinceShortCode": "PP",
        "provinceTitle": "Phnom Penh"
      },
      "originDistrict": {
        "districtId": "d11",
        "districtCode": "RUS",
        "districtShortCode": "RUS",
        "districtTitle": "Russey Keo"
      },
      "originCommune": {
        "communeId": "com3",
        "communeCode": "RUS-01",
        "communeShortCode": "RUS01",
        "communeTitle": "Tuol Sangke"
      },
      "originVillage": {
        "villageId": "vil1",
        "villageCode": "RUS-01-01",
        "villageShortCode": "RUS0101",
        "villageTitle": "Tuol Sangke 1"
      },
      "destinationCountry": {
        "countryId": "c1",
        "countryCode": "KH",
        "countryShortCode": "KHM",
        "countryTitle": "Cambodia"
      },
      "destinationProvince": {
        "provinceId": "p8",
        "provinceCode": "KDL",
        "provinceShortCode": "KDL",
        "provinceTitle": "Kandal"
      },
      "destinationDistrict": {
        "districtId": "d12",
        "districtCode": "KDL-01",
        "districtShortCode": "KDL1",
        "districtTitle": "Kandal Stueng"
      },
      "destinationCommune": {
        "communeId": "com4",
        "communeCode": "KDL-01-01",
        "communeShortCode": "KDL0101",
        "communeTitle": "Preaek Leap"
      },
      "destinationVillage": {
        "villageId": "vil2",
        "villageCode": "KDL-01-01-01",
        "villageShortCode": "KDL010101",
        "villageTitle": "Preaek Leap 1"
      },
      "currency": {
        "currencyId": "b1fc53ab-a2b7-41a9-afca-0c6d6760c111",
        "currencyCode": "USD",
        "currencySymbol": "$",
        "currencyTitle": "US Dollar"
      },
      "vatRate": 10.0,
      "vatAmount": 8.0,
      "awardedStatus": 1,
      "quotationRemark": "Warehouse storage required",
      "paymentTermSecond": "30 days",
      "quotationCommodities": [],
      "quotationSections": [
        {
          "quotationSectionId": "khfac7h6-6c49-9415-e8k4-h6h4f520k84i",
          "sectionTitle": "Storage and handling",
          "quotationInvoiceStatements": [
            {
              "quotationInvoiceStatementId": "5j2e45je-ah90-9ihd-gg40-90hjj60j9408",
              "invoiceStatementTitle": "WAREHOUSE STORAGE FEE",
              "invoiceStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "h6hja4jc-84f8-9976-4i4k-gfgh7801e77g",
                "chargeableOptionCode": "CBM",
                "chargeableOptionTitle": "CBM"
              },
              "quantity": 4.0,
              "amount": 20.0,
              "amountUsd": 20.0,
              "totalAmount": 80.0,
              "totalAmountUsd": 80.0,
              "vatRate": 10.0,
              "vatAmount": 8.0,
              "vatAmountUsd": 8.0,
              "grandTotalAmount": 88.0,
              "grandTotalAmountUsd": 88.0
            }
          ],
          "quotationReimbursementStatements": [
            {
              "quotationReimbursementStatementId": "370f38kf-714d-a448-g4hb-696kk71ka519",
              "reimbursementStatementTitle": "HANDLING FEE",
              "reimbursementStatementType": null,
              "chargeableOption": {
                "chargeableOptionId": "h6hja4jc-84f8-9976-4i4k-gfgh7801e77g",
                "chargeableOptionCode": "CBM",
                "chargeableOptionTitle": "CBM"
              },
              "quantity": 4.0,
              "amountUsd": 5.0,
              "amount": 5.0,
              "totalAmount": 20.0,
              "totalAmountUsd": 20.0,
              "vatRate": 0.0,
              "vatAmount": 0.0,
              "vatAmountUsd": 0.0,
              "grandTotalAmount": 20.0,
              "grandTotalAmountUsd": 20.0
            }
          ]
        }
      ],
      "enableStatus": 1,
      "createdBy": {
        "userAuthId": "6d6j7b94-j91g-9hij-e841-a4c7c663664j",
        "username": "warehouse_mgr",
        "fullName": "Heng Veasna"
      },
      "createdAt": "2025-10-25 13:50:25",
      "updatedBy": null,
      "updatedAt": null
    }
  }
];

/**
 * Get quotation detail by quotation ID
 * @param masterQuoteId - The quotation ID to retrieve
 * @returns QuotationDetailResponse object or null if not found
 */
export function getQuotationById(masterQuoteId: string): QuotationDetailResponse | null {
  const quotation = QUOTATION_DETAIL_DATA.find(
    (q) => q.payload.masterQuoteId === masterQuoteId
  );

  return quotation || null;
}

/**
 * Get all quotation details
 * @returns Array of all QuotationDetailResponse objects
 */
export function getAllQuotationDetails(): QuotationDetailResponse[] {
  return QUOTATION_DETAIL_DATA;
}

/**
 * Get quotations by customer ID
 * @param customerId - The customer ID to filter by
 * @returns Array of QuotationDetailResponse objects for the specified customer
 */
export function getQuotationsByCustomerId(customerId: string): QuotationDetailResponse[] {
  return QUOTATION_DETAIL_DATA.filter(
    (q) => q.payload.customer.customerId === customerId
  );
}
