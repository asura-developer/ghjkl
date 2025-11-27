import {QuotationSelection} from "../../../../data/models/quotation.model";

export interface QuotationResponse {
  success: boolean;
  code: number;
  message: string;
  error: any;
  payload: {
    data: QuotationSelection[];
    total: number;
    currentPage: number;
    perPage: number;
    lastPage: number;
  };
}

export const QUOTATION_LIST_DATA: QuotationResponse[] = [
  {
    "success": true,
    "code": 200,
    "message": "Successful",
    "error": null,
    "payload": {
      "data": [
        {
          "masterQuoteId": "fghjk9652a35sd654",
          "masterQuoteNumber": "QT8452585644",
          "customerId": "4f880db6-3b63-4d63-9e0b-618f4822af36"
        },
        {
          "masterQuoteId": "abc123def456ghi789",
          "masterQuoteNumber": "QT8452585645",
          "customerId": "5f990ec7-4c74-5e74-0f1c-729f5933bf47"
        },
        {
          "masterQuoteId": "xyz789uvw456rst123",
          "masterQuoteNumber": "QT8452585646",
          "customerId": "6g001fd8-5d85-6f85-1g2d-830g6044cg58"
        },
        {
          "masterQuoteId": "mno456pqr789stu012",
          "masterQuoteNumber": "QT8452585647",
          "customerId": "4f880db6-3b63-4d63-9e0b-618f4822af36"
        },
        {
          "masterQuoteId": "jkl345mno678pqr901",
          "masterQuoteNumber": "QT8452585648",
          "customerId": "5f990ec7-4c74-5e74-0f1c-729f5933bf47"
        },
        {
          "masterQuoteId": "def234ghi567jkl890",
          "masterQuoteNumber": "QT8452585649",
          "customerId": "6g001fd8-5d85-6f85-1g2d-830g6044cg58"
        }
      ],
      "total": 6,
      "currentPage": 1,
      "perPage": 25,
      "lastPage": 1
    }
  }
];

/**
 * Get quotation list with pagination support
 * @param page - Current page number (default: 1)
 * @param perPage - Items per page (default: 25)
 * @returns QuotationResponse object with paginated data
 */
export function getQuotationList(page: number = 1, perPage: number = 25): QuotationResponse {
  const response = QUOTATION_LIST_DATA[0];
  const allQuotations = response.payload.data;

  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedData = allQuotations.slice(startIndex, endIndex);
  const totalPages = Math.ceil(allQuotations.length / perPage);

  return {
    success: true,
    code: 200,
    message: "Successful",
    error: null,
    payload: {
      data: paginatedData,
      total: allQuotations.length,
      currentPage: page,
      perPage: perPage,
      lastPage: totalPages
    }
  };
}

/**
 * Get quotations by customer ID
 * @param customerId - The customer ID to filter by
 * @param page - Current page number (default: 1)
 * @param perPage - Items per page (default: 25)
 * @returns QuotationResponse object with filtered and paginated data
 */
export function getQuotationsByCustomerId(
  customerId: string,
  page: number = 1,
  perPage: number = 25
): QuotationResponse {
  const response = QUOTATION_LIST_DATA[0];
  const allQuotations = response.payload.data;

  // Filter by customer ID
  const filteredQuotations = allQuotations.filter(
    (q: QuotationSelection) => q.customerId === customerId
  );

  // Apply pagination
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedData = filteredQuotations.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredQuotations.length / perPage);

  return {
    success: true,
    code: 200,
    message: "Successful",
    error: null,
    payload: {
      data: paginatedData,
      total: filteredQuotations.length,
      currentPage: page,
      perPage: perPage,
      lastPage: totalPages
    }
  };
}
