import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchDetailComponent } from './company-branch-detail.component';

describe('CompanyBranchDetailComponent', () => {
  let component: CompanyBranchDetailComponent;
  let fixture: ComponentFixture<CompanyBranchDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyBranchDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyBranchDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
