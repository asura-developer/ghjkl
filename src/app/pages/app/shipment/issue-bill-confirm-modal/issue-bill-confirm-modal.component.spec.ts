import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueBillConfirmModalComponent } from './issue-bill-confirm-modal.component';

describe('IssueBillConfirmModalComponent', () => {
  let component: IssueBillConfirmModalComponent;
  let fixture: ComponentFixture<IssueBillConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IssueBillConfirmModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IssueBillConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
