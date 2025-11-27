import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatementTypeModalComponent } from './statement-type-modal.component';

describe('StatementTypeModalComponent', () => {
  let component: StatementTypeModalComponent;
  let fixture: ComponentFixture<StatementTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StatementTypeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(StatementTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
