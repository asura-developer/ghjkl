import {Injectable} from '@angular/core';

// Interfaces for generated data structure
export interface GeneratedMappedStatement {
  id: string;
  quotationInvoiceStatementId?: string;
  quotationReimbursementStatementId?: string;
  statementType: string;
  statementTypeId: string;
  chargeableOption: string;
  chargeableOptionId: string;
  statementTitle: string;
  qty: number;
  amount: number;
  vatRate: number;
}

export interface GeneratedMappedStatementGroup {
  id: string;
  name: string;
  children: GeneratedMappedStatement[];
}

export interface GeneratedMappedQuotationSection {
  id: string;
  name: string;
  quotationSectionId: string;
  children: GeneratedMappedStatementGroup[];
}

export interface GenerationStats {
  sections: number;
  totalRecords: number;
  invoiceRecords: number;
  reimbursementRecords: number;
  estimatedMemoryMB: number;
  totalAmount: number;
  generationTimeMs: number;
}

@Injectable({
  providedIn: 'root'
})
export class QuotationDataGeneratorService {

  // Sample data pools for realistic generation
  private readonly sectionTitles = [
    'Professional Services', 'Legal Consultation', 'Technical Support', 'Project Management',
    'Software Development', 'Quality Assurance', 'Business Analysis', 'IT Infrastructure',
    'Data Analytics', 'Security Services', 'Training & Education', 'Maintenance Support',
    'Research & Development', 'Marketing Services', 'Financial Advisory', 'HR Consulting',
    'Operations Management', 'Strategic Planning', 'Risk Management', 'Compliance Services'
  ];

  private readonly invoiceStatementTypes = [
    { id: 'legal-001', code: 'LEGAL', title: 'Legal Services' },
    { id: 'tech-001', code: 'TECH', title: 'Technical Services' },
    { id: 'consult-001', code: 'CONSULT', title: 'Consultation Services' },
    { id: 'dev-001', code: 'DEV', title: 'Development Services' },
    { id: 'support-001', code: 'SUPPORT', title: 'Support Services' },
    { id: 'training-001', code: 'TRAINING', title: 'Training Services' },
    { id: 'analysis-001', code: 'ANALYSIS', title: 'Analysis Services' },
    { id: 'audit-001', code: 'AUDIT', title: 'Audit Services' }
  ];

  private readonly reimbursementTypes = [
    { id: 'travel-001', code: 'TRAVEL', title: 'Travel Reimbursement' },
    { id: 'meal-001', code: 'MEAL', title: 'Meal Expenses' },
    { id: 'material-001', code: 'MATERIAL', title: 'Material Costs' },
    { id: 'equipment-001', code: 'EQUIPMENT', title: 'Equipment Rental' },
    { id: 'software-001', code: 'SOFTWARE', title: 'Software Licenses' },
    { id: 'facility-001', code: 'FACILITY', title: 'Facility Costs' }
  ];

  private readonly chargeableOptions = [
    { id: 'hourly-001', code: 'HOURLY', title: 'Hourly Rate' },
    { id: 'fixed-001', code: 'FIXED', title: 'Fixed Cost' },
    { id: 'daily-001', code: 'DAILY', title: 'Daily Rate' },
    { id: 'project-001', code: 'PROJECT', title: 'Project Based' },
    { id: 'milestone-001', code: 'MILESTONE', title: 'Milestone Based' }
  ];

  private readonly invoiceStatementTitles = [
    'Legal Consultation', 'Technical Implementation', 'Code Review', 'System Design',
    'Database Optimization', 'Security Assessment', 'Performance Tuning', 'Documentation',
    'Testing & QA', 'Project Coordination', 'Client Meetings', 'Training Sessions'
  ];

  private readonly reimbursementTitles = [
    'Travel Expenses', 'Client Meals', 'Conference Materials', 'Equipment Rental',
    'Software Licenses', 'Office Space', 'Communication Costs', 'Transportation'
  ];

  private readonly vatRates = [0.00, 0.05, 0.10, 0.15, 0.20, 0.25];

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
   * Gets random item from array
   */
  private getRandomItem<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Generates random amount between min and max with 2 decimal places
   */
  private getRandomAmount(min: number, max: number): number {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
  }

  /**
   * Generates quotation sections with specified total record count
   */
  generateQuotationData(
    totalRecords: number,
    sectionsCount?: number,
    onProgress?: (progress: number) => void
  ): GeneratedMappedQuotationSection[] {
    const startTime = Date.now();
    console.log(`🚀 Starting generation of ${totalRecords.toLocaleString()} records...`);

    // Calculate optimal sections count if not provided
    const sections = sectionsCount || Math.max(1, Math.ceil(totalRecords / 10000));
    const recordsPerSection = Math.ceil(totalRecords / sections);

    const quotationSections: GeneratedMappedQuotationSection[] = [];
    let totalGenerated = 0;

    for (let sectionIndex = 0; sectionIndex < sections; sectionIndex++) {
      // Calculate remaining records for this section
      const remainingRecords = totalRecords - totalGenerated;
      const currentSectionRecords = Math.min(recordsPerSection, remainingRecords);

      if (currentSectionRecords <= 0) break;

      // Split records between invoice and reimbursement (60/40 ratio)
      const invoiceCount = Math.ceil(currentSectionRecords * 0.6);
      const reimbursementCount = currentSectionRecords - invoiceCount;

      // Generate invoice statements
      const invoiceStatements = this.generateInvoiceStatements(invoiceCount);
      const reimbursementStatements = this.generateReimbursementStatements(reimbursementCount);

      // Create statement groups
      const children: GeneratedMappedStatementGroup[] = [
        {
          id: this.generateUUID(),
          name: 'Invoice Statement',
          children: invoiceStatements
        },
        {
          id: this.generateUUID(),
          name: 'Reimbursement Statement',
          children: reimbursementStatements
        }
      ];

      // Create section
      quotationSections.push({
        id: this.generateUUID(),
        name: `${this.getRandomItem(this.sectionTitles)} - Section ${sectionIndex + 1}`,
        quotationSectionId: `section-${this.generateUUID()}`,
        children: children
      });

      totalGenerated += currentSectionRecords;

      // Report progress
      const progress = Math.round((totalGenerated / totalRecords) * 100);
      if (onProgress) {
        onProgress(progress);
      }

      // Progress logging for large datasets
      if (totalGenerated % 100000 === 0 || totalGenerated === totalRecords) {
        console.log(`📊 Generated ${totalGenerated.toLocaleString()} / ${totalRecords.toLocaleString()} records (${progress}%)`);
      }
    }

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log(`✅ Generation completed in ${duration}ms!`);
    console.log(`🚀 Speed: ${Math.round(totalGenerated / (duration / 1000)).toLocaleString()} records/second`);

    return quotationSections;
  }

  /**
   * Generate invoice statements
   */
  private generateInvoiceStatements(count: number): GeneratedMappedStatement[] {
    const statements: GeneratedMappedStatement[] = [];

    for (let i = 0; i < count; i++) {
      const statementType = this.getRandomItem(this.invoiceStatementTypes);
      const chargeableOption = this.getRandomItem(this.chargeableOptions);

      statements.push({
        id: this.generateUUID(),
        quotationInvoiceStatementId: `inv-stmt-${this.generateUUID()}`,
        statementType: statementType.title,
        statementTypeId: statementType.id,
        chargeableOption: chargeableOption.title,
        chargeableOptionId: chargeableOption.id,
        statementTitle: this.getRandomItem(this.invoiceStatementTitles),
        qty: Math.floor(Math.random() * 100) + 1,
        amount: this.getRandomAmount(100, 10000),
        vatRate: this.getRandomItem(this.vatRates)
      });
    }

    return statements;
  }

  /**
   * Generate reimbursement statements
   */
  private generateReimbursementStatements(count: number): GeneratedMappedStatement[] {
    const statements: GeneratedMappedStatement[] = [];

    for (let i = 0; i < count; i++) {
      const statementType = this.getRandomItem(this.reimbursementTypes);
      const chargeableOption = this.getRandomItem(this.chargeableOptions);

      statements.push({
        id: this.generateUUID(),
        quotationReimbursementStatementId: `reimb-stmt-${this.generateUUID()}`,
        statementType: statementType.title,
        statementTypeId: statementType.id,
        chargeableOption: chargeableOption.title,
        chargeableOptionId: chargeableOption.id,
        statementTitle: this.getRandomItem(this.reimbursementTitles),
        qty: Math.floor(Math.random() * 50) + 1,
        amount: this.getRandomAmount(50, 5000),
        vatRate: this.getRandomItem(this.vatRates)
      });
    }

    return statements;
  }

  /**
   * Quick methods for common sizes
   */
  generate1K(): GeneratedMappedQuotationSection[] {
    return this.generateQuotationData(1000);
  }

  generate10K(): GeneratedMappedQuotationSection[] {
    return this.generateQuotationData(10000);
  }

  generate100K(): GeneratedMappedQuotationSection[] {
    return this.generateQuotationData(100000);
  }

  generate1Million(): GeneratedMappedQuotationSection[] {
    return this.generateQuotationData(1000000);
  }

  /**
   * Calculate statistics for generated data
   */
  calculateStats(data: GeneratedMappedQuotationSection[], generationTime?: number): GenerationStats {
    let totalRecords = 0;
    let invoiceRecords = 0;
    let reimbursementRecords = 0;
    let totalAmount = 0;

    data.forEach(section => {
      section.children.forEach(group => {
        if (group.name === 'Invoice Statement') {
          invoiceRecords += group.children.length;
        } else {
          reimbursementRecords += group.children.length;
        }

        group.children.forEach(statement => {
          totalAmount += statement.amount;
        });

        totalRecords += group.children.length;
      });
    });

    return {
      sections: data.length,
      totalRecords,
      invoiceRecords,
      reimbursementRecords,
      estimatedMemoryMB: Math.round((totalRecords * 350) / (1024 * 1024)),
      totalAmount: Math.round(totalAmount * 100) / 100,
      generationTimeMs: generationTime || 0
    };
  }
}
