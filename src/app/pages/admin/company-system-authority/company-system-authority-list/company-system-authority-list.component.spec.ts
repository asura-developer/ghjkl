import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySystemAuthorityListComponent } from './company-system-authority-list.component';

describe('CompanySystemAuthorityListComponent', () => {
  let component: CompanySystemAuthorityListComponent;
  let fixture: ComponentFixture<CompanySystemAuthorityListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanySystemAuthorityListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanySystemAuthorityListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
