import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellInputTextComponent } from './cell-input-text.component';

describe('CellInputTextComponent', () => {
  let component: CellInputTextComponent;
  let fixture: ComponentFixture<CellInputTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CellInputTextComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CellInputTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
