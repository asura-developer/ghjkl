import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserMobileRoleDetailComponent } from './company-user-mobile-role-detail.component';

describe('CompanyUserMobileRoleDetailComponent', () => {
  let component: CompanyUserMobileRoleDetailComponent;
  let fixture: ComponentFixture<CompanyUserMobileRoleDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyUserMobileRoleDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyUserMobileRoleDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
