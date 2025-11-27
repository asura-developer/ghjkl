import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotationIssuedConfirmModalComponent } from './quotation-issued-confirm-modal.component';

describe('QuotationIssuedConfirmModalComponent', () => {
  let component: QuotationIssuedConfirmModalComponent;
  let fixture: ComponentFixture<QuotationIssuedConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuotationIssuedConfirmModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QuotationIssuedConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
