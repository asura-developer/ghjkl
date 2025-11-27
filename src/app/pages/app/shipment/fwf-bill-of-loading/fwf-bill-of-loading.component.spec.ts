import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FwfBillOfLoadingComponent } from './fwf-bill-of-loading.component';

describe('FwfBillOfLoadingComponent', () => {
  let component: FwfBillOfLoadingComponent;
  let fixture: ComponentFixture<FwfBillOfLoadingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FwfBillOfLoadingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FwfBillOfLoadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
