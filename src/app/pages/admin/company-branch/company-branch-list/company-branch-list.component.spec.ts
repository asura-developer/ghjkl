import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchListComponent } from './company-branch-list.component';

describe('CompanyBranchListComponent', () => {
  let component: CompanyBranchListComponent;
  let fixture: ComponentFixture<CompanyBranchListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyBranchListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyBranchListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
