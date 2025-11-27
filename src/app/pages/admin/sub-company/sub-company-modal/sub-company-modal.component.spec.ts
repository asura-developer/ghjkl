import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubCompanyModalComponent } from './sub-company-modal.component';

describe('SubCompanyModalComponent', () => {
  let component: SubCompanyModalComponent;
  let fixture: ComponentFixture<SubCompanyModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubCompanyModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubCompanyModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
