import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySystemAuthorityDetailComponent } from './company-system-authority-detail.component';

describe('CompanySystemAuthorityDetailComponent', () => {
  let component: CompanySystemAuthorityDetailComponent;
  let fixture: ComponentFixture<CompanySystemAuthorityDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanySystemAuthorityDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanySystemAuthorityDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
