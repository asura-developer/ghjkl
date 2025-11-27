import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotationInvoiceStatementDetailComponent } from './quotation-invoice-statement-detail.component';

describe('QuotationInvoiceStatementDetailComponent', () => {
  let component: QuotationInvoiceStatementDetailComponent;
  let fixture: ComponentFixture<QuotationInvoiceStatementDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuotationInvoiceStatementDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QuotationInvoiceStatementDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
