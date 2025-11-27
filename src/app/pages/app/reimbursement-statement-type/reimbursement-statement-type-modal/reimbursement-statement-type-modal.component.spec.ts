import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReimbursementStatementTypeModalComponent } from './reimbursement-statement-type-modal.component';

describe('ReimbursementStatementTypeModalComponent', () => {
  let component: ReimbursementStatementTypeModalComponent;
  let fixture: ComponentFixture<ReimbursementStatementTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReimbursementStatementTypeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ReimbursementStatementTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
