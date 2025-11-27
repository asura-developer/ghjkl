import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyTypeModalComponent } from './company-type-modal.component';

describe('CompanyTypeModalComponent', () => {
  let component: CompanyTypeModalComponent;
  let fixture: ComponentFixture<CompanyTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyTypeModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
