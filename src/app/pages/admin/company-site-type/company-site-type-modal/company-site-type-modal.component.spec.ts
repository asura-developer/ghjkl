import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySiteTypeModalComponent } from './company-site-type-modal.component';

describe('CompanySiteTypeModalComponent', () => {
  let component: CompanySiteTypeModalComponent;
  let fixture: ComponentFixture<CompanySiteTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CompanySiteTypeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanySiteTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
