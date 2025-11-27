import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticServiceModalComponent } from './logistic-service-modal.component';

describe('LogisticServiceModalComponent', () => {
  let component: LogisticServiceModalComponent;
  let fixture: ComponentFixture<LogisticServiceModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticServiceModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LogisticServiceModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
