import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellSelectEnableStatusComponent } from './cell-select-enable-status.component';

describe('CellSelectEnableStatusComponent', () => {
  let component: CellSelectEnableStatusComponent;
  let fixture: ComponentFixture<CellSelectEnableStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellSelectEnableStatusComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CellSelectEnableStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
