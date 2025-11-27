import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBankModalComponent } from './company-bank-modal.component';

describe('CompanyBankModalComponent', () => {
  let component: CompanyBankModalComponent;
  let fixture: ComponentFixture<CompanyBankModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyBankModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyBankModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
