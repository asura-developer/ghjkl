import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySystemAuthorityModalComponent } from './company-system-authority-modal.component';

describe('CompanySystemAuthorityModalComponent', () => {
  let component: CompanySystemAuthorityModalComponent;
  let fixture: ComponentFixture<CompanySystemAuthorityModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanySystemAuthorityModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanySystemAuthorityModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
