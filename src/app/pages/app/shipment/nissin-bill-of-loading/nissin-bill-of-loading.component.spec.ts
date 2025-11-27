import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NissinBillOfLoadingComponent } from './nissin-bill-of-loading.component';

describe('NissinBillOfLoadingComponent', () => {
  let component: NissinBillOfLoadingComponent;
  let fixture: ComponentFixture<NissinBillOfLoadingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NissinBillOfLoadingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NissinBillOfLoadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
