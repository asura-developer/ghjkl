import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyCurrencyModalComponent } from './company-currency-modal.component';

describe('CompanyCurrencyModalComponent', () => {
  let component: CompanyCurrencyModalComponent;
  let fixture: ComponentFixture<CompanyCurrencyModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyCurrencyModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyCurrencyModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
