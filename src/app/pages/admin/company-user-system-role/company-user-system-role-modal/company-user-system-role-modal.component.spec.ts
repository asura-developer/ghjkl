import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserSystemRoleModalComponent } from './company-user-system-role-modal.component';

describe('CompanyUserSystemRoleModalComponent', () => {
  let component: CompanyUserSystemRoleModalComponent;
  let fixture: ComponentFixture<CompanyUserSystemRoleModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyUserSystemRoleModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyUserSystemRoleModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
