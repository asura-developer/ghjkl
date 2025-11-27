import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerFileManagerOperationComponent } from './customer-file-manager-operation.component';

describe('CustomerFileManagerOperationComponent', () => {
  let component: CustomerFileManagerOperationComponent;
  let fixture: ComponentFixture<CustomerFileManagerOperationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerFileManagerOperationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerFileManagerOperationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
