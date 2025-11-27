import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RowCustomerBuildingStatusComponent } from './row-customer-building-status.component';

describe('RowCustomerBuildingStatusComponent', () => {
  let component: RowCustomerBuildingStatusComponent;
  let fixture: ComponentFixture<RowCustomerBuildingStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RowCustomerBuildingStatusComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RowCustomerBuildingStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
