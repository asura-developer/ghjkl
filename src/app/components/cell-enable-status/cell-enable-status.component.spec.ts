import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellEnableStatusComponent } from './cell-enable-status.component';

describe('CellEnableStatusComponent', () => {
  let component: CellEnableStatusComponent;
  let fixture: ComponentFixture<CellEnableStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellEnableStatusComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CellEnableStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
