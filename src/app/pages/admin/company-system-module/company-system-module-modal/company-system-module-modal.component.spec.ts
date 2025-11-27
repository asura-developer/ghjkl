import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySystemModuleModalComponent } from './company-system-module-modal.component';

describe('CompanySystemModuleModalComponent', () => {
  let component: CompanySystemModuleModalComponent;
  let fixture: ComponentFixture<CompanySystemModuleModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanySystemModuleModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanySystemModuleModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
