import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerApproachStatusFileManagerListComponent } from './customer-approach-status-file-manager-list.component';

describe('CustomerApproachStatusFileManagerListComponent', () => {
  let component: CustomerApproachStatusFileManagerListComponent;
  let fixture: ComponentFixture<CustomerApproachStatusFileManagerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerApproachStatusFileManagerListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerApproachStatusFileManagerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
