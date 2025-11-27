import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellInputTypeAheadTextComponent } from './cell-input-type-ahead-text.component';

describe('CellInputTypeAheadTextComponent', () => {
  let component: CellInputTypeAheadTextComponent;
  let fixture: ComponentFixture<CellInputTypeAheadTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellInputTypeAheadTextComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CellInputTypeAheadTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
