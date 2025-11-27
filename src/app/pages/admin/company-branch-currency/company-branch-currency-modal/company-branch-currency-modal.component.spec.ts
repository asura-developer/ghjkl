import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchCurrencyModalComponent } from './company-branch-currency-modal.component';

describe('CompanyBranchCurrencyModalComponent', () => {
  let component: CompanyBranchCurrencyModalComponent;
  let fixture: ComponentFixture<CompanyBranchCurrencyModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyBranchCurrencyModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyBranchCurrencyModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
