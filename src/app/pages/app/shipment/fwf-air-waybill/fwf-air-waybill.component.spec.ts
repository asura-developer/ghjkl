import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FwfAirWaybillComponent } from './fwf-air-waybill.component';

describe('FwfAirWaybillComponent', () => {
  let component: FwfAirWaybillComponent;
  let fixture: ComponentFixture<FwfAirWaybillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FwfAirWaybillComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FwfAirWaybillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
