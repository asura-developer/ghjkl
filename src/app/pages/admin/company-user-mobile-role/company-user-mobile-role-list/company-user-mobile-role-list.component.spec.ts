import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserMobileRoleListComponent } from './company-user-mobile-role-list.component';

describe('CompanyUserMobileRoleListComponent', () => {
  let component: CompanyUserMobileRoleListComponent;
  let fixture: ComponentFixture<CompanyUserMobileRoleListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyUserMobileRoleListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyUserMobileRoleListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
