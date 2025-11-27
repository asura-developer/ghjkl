import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellActiveStatusComponent } from './cell-active-status.component';

describe('CellActiveStatusComponent', () => {
  let component: CellActiveStatusComponent;
  let fixture: ComponentFixture<CellActiveStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellActiveStatusComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CellActiveStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
