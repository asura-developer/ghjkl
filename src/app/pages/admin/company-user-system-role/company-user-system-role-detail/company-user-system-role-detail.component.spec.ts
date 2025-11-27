import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserSystemRoleDetailComponent } from './company-user-system-role-detail.component';

describe('CompanyUserSystemRoleDetailComponent', () => {
  let component: CompanyUserSystemRoleDetailComponent;
  let fixture: ComponentFixture<CompanyUserSystemRoleDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyUserSystemRoleDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyUserSystemRoleDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
