import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvanceClearanceComponent } from './advance-clearance.component';

describe('AdvanceClearanceComponent', () => {
  let component: AdvanceClearanceComponent;
  let fixture: ComponentFixture<AdvanceClearanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdvanceClearanceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AdvanceClearanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
