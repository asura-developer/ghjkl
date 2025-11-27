import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarLabelRotationChartComponent } from './bar-label-rotation-chart.component';

describe('BarLabelRotationChartComponent', () => {
  let component: BarLabelRotationChartComponent;
  let fixture: ComponentFixture<BarLabelRotationChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BarLabelRotationChartComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BarLabelRotationChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
