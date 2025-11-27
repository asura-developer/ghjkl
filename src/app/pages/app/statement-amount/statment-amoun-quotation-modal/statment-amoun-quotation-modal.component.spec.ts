import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatmentAmounQuotationModalComponent } from './statment-amoun-quotation-modal.component';

describe('StatmentAmounQuotationModalComponent', () => {
  let component: StatmentAmounQuotationModalComponent;
  let fixture: ComponentFixture<StatmentAmounQuotationModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StatmentAmounQuotationModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(StatmentAmounQuotationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
