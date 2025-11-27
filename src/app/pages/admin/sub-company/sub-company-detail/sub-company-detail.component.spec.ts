import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubCompanyDetailComponent } from './sub-company-detail.component';

describe('SubCompanyDetailComponent', () => {
  let component: SubCompanyDetailComponent;
  let fixture: ComponentFixture<SubCompanyDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubCompanyDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubCompanyDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
