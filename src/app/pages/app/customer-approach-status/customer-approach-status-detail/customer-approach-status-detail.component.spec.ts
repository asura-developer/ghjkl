import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerApproachStatusDetailComponent } from './customer-approach-status-detail.component';

describe('CustomerApproachStatusDetailComponent', () => {
  let component: CustomerApproachStatusDetailComponent;
  let fixture: ComponentFixture<CustomerApproachStatusDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerApproachStatusDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerApproachStatusDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
