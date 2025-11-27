import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerFileManagerDetailComponent } from './customer-file-manager-detail.component';

describe('CustomerFileManagerDetailComponent', () => {
  let component: CustomerFileManagerDetailComponent;
  let fixture: ComponentFixture<CustomerFileManagerDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerFileManagerDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerFileManagerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
