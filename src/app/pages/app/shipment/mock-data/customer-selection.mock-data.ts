// Customer data interfaces
export interface Country {
  countryId?: string;
  countryCode?: string;
  countryTitle?: string;
  countryShortCode?: string;
}

export interface Province {
  provinceId?: string;
  provinceCode?: string | null;
  provinceShortCode?: string;
  provinceTitle?: string;
}

export interface District {
  districtId?: string;
  districtCode?: string | null;
  districtShortCode?: string | null;
  districtTitle?: string;
}

export interface Commune {
  communeId?: string;
  communeCode?: string | null;
  communeShortCode?: string;
  communeTitle?: string;
}

export interface Village {
  villageId?: string;
  villageCode?: string | null;
  villageShortCode?: string;
  villageTitle?: string;
}

export interface CustomerData {
  customerId: string;
  accountNumber: string;
  username: string | null;
  customerName: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  faxNumber: string | null;
  country: Country;
  province: Province;
  district: District;
  commune: Commune | null;
  village: Village | null;
  address: string;
}

export interface CustomerResponse {
  success: boolean;
  code: number;
  message: string;
  error: any;
  payload: {
    data: CustomerData[];
    total: number;
    currentPage: number;
    perPage: number;
    lastPage: number;
  };
}

export const CUSTOMER_LIST_DATA: CustomerResponse[] = [
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "data": [
        {
          "customerId": "4f880db6-3b63-4d63-9e0b-618f4822af36",
          "accountNumber": "164208",
          "username": null,
          "customerName": "Ruos Sovannra",
          "fullName": "Ruos Sovannra",
          "phoneNumber": "016318810",
          "email": "vannraruos@gmail.com",
          "faxNumber": null,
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
          "address": "4\nSaint 454"
        },
        {
          "customerId": "5f990ec7-4c74-5e74-0f1c-729f5933bf47",
          "accountNumber": "164209",
          "username": "sokchea.lim",
          "customerName": "Lim Sokchea",
          "fullName": "Lim Sokchea",
          "phoneNumber": "012345678",
          "email": "sokchea.lim@example.com",
          "faxNumber": "023456789",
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
          "address": "Street 123, House #45\nTonle Bassac, Chamkar Mon"
        },
        {
          "customerId": "6g001fd8-5d85-6f85-1g2d-830g6044cg58",
          "accountNumber": "164210",
          "username": null,
          "customerName": "Phan Rithy",
          "fullName": "Phan Rithy",
          "phoneNumber": "098765432",
          "email": "rithy.phan@gmail.com",
          "faxNumber": null,
          "country": {
            "countryId": "db614ffd-45cf-4b67-be0b-476d893b886e",
            "countryCode": "855",
            "countryShortCode": "KH",
            "countryTitle": "Cambodia"
          },
          "province": {
            "provinceId": "s8t9u0v1-8888-9999-0000-111122223333",
            "provinceCode": "SR",
            "provinceShortCode": "SR",
            "provinceTitle": "Siem Reap"
          },
          "district": {
            "districtId": "t9u0v1w2-9999-0000-1111-222233334444",
            "districtCode": "SRC",
            "districtShortCode": "SRC",
            "districtTitle": "Siem Reap City"
          },
          "commune": {
            "communeId": "u0v1w2x3-0000-1111-2222-333344445555",
            "communeCode": "SK",
            "communeShortCode": "SK",
            "communeTitle": "Sala Kamreuk"
          },
          "village": null,
          "address": "National Road 6\nVillage 2, Sala Kamreuk"
        }
      ],
      "total": 3,
      "currentPage": 1,
      "perPage": 25,
      "lastPage": 1
    }
  }
];

/**
 * Utility Methods for Customer Data
 */

/**
 * Get customer list with pagination support
 * @param page - Current page number (default: 1)
 * @param perPage - Items per page (default: 25)
 * @returns CustomerResponse object with paginated data
 */
export function getCustomerList(page: number = 1, perPage: number = 25): CustomerResponse {
  const response = CUSTOMER_LIST_DATA[0];
  const allCustomers = response.payload.data;

  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedData = allCustomers.slice(startIndex, endIndex);
  const totalPages = Math.ceil(allCustomers.length / perPage);

  return {
    success: true,
    code: 200,
    message: "Successful",
    error: null,
    payload: {
      data: paginatedData,
      total: allCustomers.length,
      currentPage: page,
      perPage: perPage,
      lastPage: totalPages
    }
  };
}

/**
 * Get customer by ID
 * @param customerId - The customer ID to search for
 * @returns CustomerData object if found, null otherwise
 */
export function getCustomerById(customerId: string): CustomerData | null {
  const response = CUSTOMER_LIST_DATA[0];
  const allCustomers = response.payload.data;
  return allCustomers.find((c: CustomerData) => c.customerId === customerId) || null;
}

/**
 * Get customer by account number
 * @param accountNumber - The account number to search for
 * @returns CustomerData object if found, null otherwise
 */
export function getCustomerByAccountNumber(accountNumber: string): CustomerData | null {
  const response = CUSTOMER_LIST_DATA[0];
  const allCustomers = response.payload.data;
  return allCustomers.find((c: CustomerData) => c.accountNumber === accountNumber) || null;
}

/**
 * Get customer by email
 * @param email - The email to search for
 * @returns CustomerData object if found, null otherwise
 */
export function getCustomerByEmail(email: string): CustomerData | null {
  const response = CUSTOMER_LIST_DATA[0];
  const allCustomers = response.payload.data;
  return allCustomers.find((c: CustomerData) => c.email.toLowerCase() === email.toLowerCase()) || null;
}

/**
 * Get all customers
 * @returns Array of all customer data
 */
export function getAllCustomers(): CustomerData[] {
  return CUSTOMER_LIST_DATA[0].payload.data;
}

/**
 * Search customers by multiple criteria
 * @param criteria - Object containing search criteria
 * @returns Array of matching customers
 */
export function searchCustomers(criteria: {
  customerName?: string;
  email?: string;
  phoneNumber?: string;
  accountNumber?: string;
  province?: string;
  district?: string;
}): CustomerData[] {
  const allCustomers = getAllCustomers();

  return allCustomers.filter((customer: CustomerData) => {
    let matches = true;

    if (criteria.customerName) {
      matches = matches && customer.customerName.toLowerCase().includes(criteria.customerName.toLowerCase());
    }
    if (criteria.email) {
      matches = matches && customer.email.toLowerCase().includes(criteria.email.toLowerCase());
    }
    if (criteria.phoneNumber) {
      matches = matches && customer.phoneNumber.includes(criteria.phoneNumber);
    }
    if (criteria.accountNumber) {
      matches = matches && customer.accountNumber.includes(criteria.accountNumber);
    }
    if (criteria.province) {
      matches = matches && customer.province?.provinceTitle?.toLowerCase().includes(criteria.province.toLowerCase());
    }
    if (criteria.district) {
      matches = matches && customer.district?.districtTitle?.toLowerCase().includes(criteria.district.toLowerCase());
    }

    return matches;
  });
}

/**
 * Get customers by province
 * @param provinceTitle - The province title to filter by
 * @returns Array of customers in the specified province
 */
export function getCustomersByProvince(provinceTitle: string): CustomerData[] {
  const allCustomers = getAllCustomers();
  return allCustomers.filter((c: CustomerData) =>
    c.province?.provinceTitle?.toLowerCase() === provinceTitle.toLowerCase()
  );
}

/**
 * Get customers by district
 * @param districtTitle - The district title to filter by
 * @returns Array of customers in the specified district
 */
export function getCustomersByDistrict(districtTitle: string): CustomerData[] {
  const allCustomers = getAllCustomers();
  return allCustomers.filter((c: CustomerData) =>
    c.district?.districtTitle?.toLowerCase() === districtTitle.toLowerCase()
  );
}

/**
 * Get customers by country
 * @param countryTitle - The country title to filter by
 * @returns Array of customers in the specified country
 */
export function getCustomersByCountry(countryTitle: string): CustomerData[] {
  const allCustomers = getAllCustomers();
  return allCustomers.filter((c: CustomerData) =>
    c.country?.countryTitle?.toLowerCase() === countryTitle.toLowerCase()
  );
}

/**
 * Get customer statistics
 * @returns Object containing various statistics about customers
 */
export function getCustomerStatistics() {
  const allCustomers = getAllCustomers();

  const stats = {
    total: allCustomers.length,
    withUsername: 0,
    withFax: 0,
    byCountry: {} as Record<string, number>,
    byProvince: {} as Record<string, number>,
    byDistrict: {} as Record<string, number>
  };

  allCustomers.forEach((customer: CustomerData) => {
    // Count customers with username
    if (customer.username) {
      stats.withUsername++;
    }

    // Count customers with fax
    if (customer.faxNumber) {
      stats.withFax++;
    }

    // Count by country
    const country = customer.country?.countryTitle || 'Unknown';
    stats.byCountry[country] = (stats.byCountry[country] || 0) + 1;

    // Count by province
    const province = customer.province?.provinceTitle || 'Unknown';
    stats.byProvince[province] = (stats.byProvince[province] || 0) + 1;

    // Count by district
    const district = customer.district?.districtTitle || 'Unknown';
    stats.byDistrict[district] = (stats.byDistrict[district] || 0) + 1;
  });

  return stats;
}

/**
 * Sort customers by name
 * @param order - 'asc' or 'desc'
 * @returns Sorted array of customers
 */
export function sortCustomersByName(order: 'asc' | 'desc' = 'asc'): CustomerData[] {
  const allCustomers = [...getAllCustomers()];

  return allCustomers.sort((a, b) => {
    const nameA = a.customerName.toLowerCase();
    const nameB = b.customerName.toLowerCase();

    if (order === 'asc') {
      return nameA.localeCompare(nameB);
    } else {
      return nameB.localeCompare(nameA);
    }
  });
}

/**
 * Validate customer email format
 * @param email - Email to validate
 * @returns Boolean indicating if email is valid
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Check if customer exists by email
 * @param email - Email to check
 * @returns Boolean indicating if customer exists
 */
export function customerExistsByEmail(email: string): boolean {
  return getCustomerByEmail(email) !== null;
}

/**
 * Check if customer exists by account number
 * @param accountNumber - Account number to check
 * @returns Boolean indicating if customer exists
 */
export function customerExistsByAccountNumber(accountNumber: string): boolean {
  return getCustomerByAccountNumber(accountNumber) !== null;
}
