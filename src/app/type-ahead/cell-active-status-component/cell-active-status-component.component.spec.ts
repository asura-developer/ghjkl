import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellActiveStatusComponentComponent } from './cell-active-status-component.component';

describe('CellActiveStatusComponentComponent', () => {
  let component: CellActiveStatusComponentComponent;
  let fixture: ComponentFixture<CellActiveStatusComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CellActiveStatusComponentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CellActiveStatusComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
