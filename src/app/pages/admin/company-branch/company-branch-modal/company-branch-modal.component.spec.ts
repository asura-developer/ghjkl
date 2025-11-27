import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchModalComponent } from './company-branch-modal.component';

describe('CompanyBranchModalComponent', () => {
  let component: CompanyBranchModalComponent;
  let fixture: ComponentFixture<CompanyBranchModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyBranchModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyBranchModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
