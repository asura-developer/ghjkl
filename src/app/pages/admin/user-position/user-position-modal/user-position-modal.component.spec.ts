import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPositionModalComponent } from './user-position-modal.component';

describe('UserPositionModalComponent', () => {
  let component: UserPositionModalComponent;
  let fixture: ComponentFixture<UserPositionModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserPositionModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPositionModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
