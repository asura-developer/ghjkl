import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserMobileRoleModalComponent } from './company-user-mobile-role-modal.component';

describe('CompanyUserMobileRoleModalComponent', () => {
  let component: CompanyUserMobileRoleModalComponent;
  let fixture: ComponentFixture<CompanyUserMobileRoleModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyUserMobileRoleModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyUserMobileRoleModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
