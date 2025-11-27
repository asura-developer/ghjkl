import {Injectable} from '@angular/core';

// Input interfaces
interface QuotationInvoiceStatement {
  invoiceStatementTitle: string;
  chargeableOptionId: string;
  quantity: number;
  amount: number;
  vatRate: number;
}

interface QuotationReimbursementStatement {
  reimbursementStatementTitle: string;
  chargeableOptionId: string;
  quantity: number;
  amount: number;
  vatRate: number;
}

interface QuotationSection {
  sectionTitle: string;
  quotationSectionId:string;
  quotationInvoiceStatements: QuotationInvoiceStatement[];
  quotationReimbursementStatements: QuotationReimbursementStatement[];
}

// Output interfaces
interface MappedStatement {
  id: string;
  statementType: string;
  statementTypeId?: string;
  chargeableOption: string;
  chargeableOptionId?: string;
  statementTitle: string;
  qty: number;
  amount: number;
  vatRate: number;
}

interface MappedStatementGroup {
  id: string;
  name: string;
  children: MappedStatement[];
}

interface MappedQuotationSection {
  id: string;
  name: string;
  children: MappedStatementGroup[];
}

interface InvoiceStatement {
  invoiceStatementTypeId: string;
  invoiceStatementTypeCode: string;
  invoiceStatementTypeTitle: string;
}

interface ReimbursementStatement {
  reimbursementStatementTypeId: string;
  reimbursementStatementTypeCode: string;
  reimbursementStatementTitle: string;
}

interface ChargeableOption {
  chargeableOptionId: string;
  chargeableOptionCode: string;
  chargeableOptionTitle: string;
}

interface QuotationInvoiceStatement {
  quotationInvoiceStatementId:string;
  invoiceStatementTitle: string;
  invoiceStatementType: InvoiceStatement;
  chargeableOption: ChargeableOption;
  quantity: number;
  amount: number;
  vatRate: number;
}

interface QuotationReimbursementStatement {
  quotationReimbursementStatementId:string;
  reimbursementStatementTitle: string;
  reimbursementStatementType: ReimbursementStatement;
  chargeableOption: ChargeableOption;
  quantity: number;
  amount: number;
  vatRate: number;
}

interface QuotationSection {
  sectionTitle: string;
  quotationInvoiceStatements: QuotationInvoiceStatement[];
  quotationReimbursementStatements: QuotationReimbursementStatement[];
}

interface QuotationData {
  quotationSections: QuotationSection[];
}

@Injectable({
  providedIn: 'root'
})
export class QuotationMapperService {

  constructor() { }

  /**
   * Generates a UUID v4
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Maps quotation sections to hierarchical structure
   */
  mapQuotationSections(quotationData: {
    quotationSections: {
      sectionTitle: string;
      quotationSectionId:string;
      quotationInvoiceStatements: {
        quotationInvoiceStatementId:string;
        invoiceStatementTitle: string;
        invoiceStatementType: {
          invoiceStatementTypeId: string;
          invoiceStatementTypeCode: string;
          invoiceStatementTypeTitle: string
        };
        chargeableOption: { chargeableOptionId: string; chargeableOptionCode: string; chargeableOptionTitle: string };
        quantity: number;
        amount: number;
        vatRate: number
      }[];
      quotationReimbursementStatements: {
        statementTitle: string;
        quotationReimbursementStatementId:string;
        reimbursementStatement: {
          reimbursementStatementTypeId: string;
          reimbursementStatementTypeCode: string;
          reimbursementStatementTitle: string
        };
        chargeableOption: { chargeableOptionId: string; chargeableOptionCode: string; chargeableOptionTitle: string };
        quantity: number;
        amount: number;
        vatRate: number
      }[]
    }[]
  }): MappedQuotationSection[] {
    return quotationData.quotationSections.map(section => {
      const children: MappedStatementGroup[] = [];

      // Add Invoice Statement group
      if (section.quotationInvoiceStatements && section.quotationInvoiceStatements.length >= 0) {
        children.push({
          id: this.generateUUID(),
          name: 'Invoice Statement',
          children: section.quotationInvoiceStatements.map(statement => ({
            id: this.generateUUID(),
            quotationInvoiceStatementId:statement.quotationInvoiceStatementId,
            statementType: statement?.invoiceStatementType?.invoiceStatementTypeTitle,
            statementTypeId: statement?.invoiceStatementType?.invoiceStatementTypeId,
            chargeableOption: statement?.chargeableOption?.chargeableOptionTitle,
            chargeableOptionId: statement?.chargeableOption?.chargeableOptionId,
            statementTitle: statement?.invoiceStatementTitle,
            qty: statement?.quantity,
            amount: statement.amount,
            vatRate: statement.vatRate
          }))
        });
      }

      // Add Reimbursement Statement group
      if (section.quotationReimbursementStatements && section.quotationReimbursementStatements.length >= 0) {
        children.push({
          id: this.generateUUID(),
          name: 'Reimbursement Statement',
          children: section.quotationReimbursementStatements.map(statement => ({
            id: this.generateUUID(),
            quotationReimbursementStatementId:statement?.quotationReimbursementStatementId,
            statementType: statement?.reimbursementStatement?.reimbursementStatementTitle,
            statementTypeId: statement?.reimbursementStatement?.reimbursementStatementTypeId,
            chargeableOption: statement?.chargeableOption?.chargeableOptionTitle,
            chargeableOptionId: statement?.chargeableOption?.chargeableOptionId,
            statementTitle: statement?.statementTitle,
            qty: statement?.quantity,
            amount: statement?.amount,
            vatRate: statement?.vatRate
          }))
        });
      }

      return {
        id: this.generateUUID(),
        name: section.sectionTitle,
        quotationSectionId:section.quotationSectionId,
        children: children
      };
    });
  }

}
