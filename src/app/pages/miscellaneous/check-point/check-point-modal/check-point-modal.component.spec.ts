import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckPointModalComponent } from './check-point-modal.component';

describe('CheckPointModalComponent', () => {
  let component: CheckPointModalComponent;
  let fixture: ComponentFixture<CheckPointModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckPointModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CheckPointModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
