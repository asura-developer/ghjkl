import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproachStatusModalComponent } from './approach-status-modal.component';

describe('ApproachStatusModalComponent', () => {
  let component: ApproachStatusModalComponent;
  let fixture: ComponentFixture<ApproachStatusModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApproachStatusModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ApproachStatusModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
