import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserSystemRoleListComponent } from './company-user-system-role-list.component';

describe('CompanyUserSystemRoleListComponent', () => {
  let component: CompanyUserSystemRoleListComponent;
  let fixture: ComponentFixture<CompanyUserSystemRoleListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyUserSystemRoleListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyUserSystemRoleListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
