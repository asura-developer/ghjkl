import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserDetailComponent } from './company-user-detail.component';

describe('CompanyUserDetailComponent', () => {
  let component: CompanyUserDetailComponent;
  let fixture: ComponentFixture<CompanyUserDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyUserDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyUserDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
