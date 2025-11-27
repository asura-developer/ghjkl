import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserDepartmentModalComponent } from './user-department-modal.component';

describe('UserDepartmentModalComponent', () => {
  let component: UserDepartmentModalComponent;
  let fixture: ComponentFixture<UserDepartmentModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserDepartmentModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UserDepartmentModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
