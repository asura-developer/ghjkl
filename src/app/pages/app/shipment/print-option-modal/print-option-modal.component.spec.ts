import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrintOptionModalComponent } from './print-option-modal.component';

describe('PrintOptionModalComponent', () => {
  let component: PrintOptionModalComponent;
  let fixture: ComponentFixture<PrintOptionModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PrintOptionModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PrintOptionModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
