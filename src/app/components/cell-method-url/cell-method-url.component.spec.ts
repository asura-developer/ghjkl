import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellMethodUrlComponent } from './cell-method-url.component';

describe('CellMethodUrlComponent', () => {
  let component: CellMethodUrlComponent;
  let fixture: ComponentFixture<CellMethodUrlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CellMethodUrlComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CellMethodUrlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
