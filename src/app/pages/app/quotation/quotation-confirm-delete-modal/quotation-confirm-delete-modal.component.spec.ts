import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotationConfirmDeleteModalComponent } from './quotation-confirm-delete-modal.component';

describe('QuotationConfirmDeleteModalComponent', () => {
  let component: QuotationConfirmDeleteModalComponent;
  let fixture: ComponentFixture<QuotationConfirmDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuotationConfirmDeleteModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QuotationConfirmDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
