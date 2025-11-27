import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerFileManagerListComponent } from './customer-file-manager-list.component';

describe('CustomerFileManagerListComponent', () => {
  let component: CustomerFileManagerListComponent;
  let fixture: ComponentFixture<CustomerFileManagerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerFileManagerListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerFileManagerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
