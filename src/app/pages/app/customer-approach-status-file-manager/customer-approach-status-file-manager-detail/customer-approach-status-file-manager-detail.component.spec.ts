import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerApproachStatusFileManagerDetailComponent } from './customer-approach-status-file-manager-detail.component';

describe('CustomerApproachStatusFileManagerDetailComponent', () => {
  let component: CustomerApproachStatusFileManagerDetailComponent;
  let fixture: ComponentFixture<CustomerApproachStatusFileManagerDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerApproachStatusFileManagerDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerApproachStatusFileManagerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
