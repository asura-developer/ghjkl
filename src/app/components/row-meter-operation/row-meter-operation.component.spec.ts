import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RowMeterOperationComponent } from './row-meter-operation.component';

describe('RowMeterOperationComponent', () => {
  let component: RowMeterOperationComponent;
  let fixture: ComponentFixture<RowMeterOperationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RowMeterOperationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RowMeterOperationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
