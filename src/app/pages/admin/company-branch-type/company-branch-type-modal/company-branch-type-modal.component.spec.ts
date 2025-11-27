import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchTypeModalComponent } from './company-branch-type-modal.component';

describe('CompanyBranchTypeModalComponent', () => {
  let component: CompanyBranchTypeModalComponent;
  let fixture: ComponentFixture<CompanyBranchTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyBranchTypeModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyBranchTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
