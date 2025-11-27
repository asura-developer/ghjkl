import {Component, Input} from '@angular/core';

@Component({
  selector: 'quotation-bill',
  templateUrl: './quotation-bill.component.html',
  styleUrl: './quotation-bill.component.scss'
})
export class QuotationBillComponent {

  @Input() quotationBillData?: any;

  getStatementRowNumber(item: any, sectionIndex: number, i: number): number {
    if (sectionIndex === 0) {
      return i + 1;
    }
    const prevCount = (item?.invoiceCharges || [])
      .slice(0, sectionIndex)
      .map((c: any) => c.statements?.length || 0)
      .reduce((a: number, b: number) => a + b, 0);
    return prevCount + i + 1;
  }

  getTotalStatements(item: any): number {
    if (!item?.invoiceCharges) return 0;
    return item.invoiceCharges.reduce(
      (count: number, charge: any) =>
        count + (charge.statements?.length || 0) + 1, // +1 for the section itself
      0
    );
  }

  protected readonly Boolean = Boolean;
}
