import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatementAmountDetailComponent } from './statement-amount-detail.component';

describe('StatementAmountDetailComponent', () => {
  let component: StatementAmountDetailComponent;
  let fixture: ComponentFixture<StatementAmountDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StatementAmountDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(StatementAmountDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
