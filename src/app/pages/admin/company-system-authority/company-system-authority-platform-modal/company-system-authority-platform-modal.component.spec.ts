import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySystemAuthorityPlatformModalComponent } from './company-system-authority-platform-modal.component';

describe('CompanySystemAuthorityPlatformModalComponent', () => {
  let component: CompanySystemAuthorityPlatformModalComponent;
  let fixture: ComponentFixture<CompanySystemAuthorityPlatformModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanySystemAuthorityPlatformModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanySystemAuthorityPlatformModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
