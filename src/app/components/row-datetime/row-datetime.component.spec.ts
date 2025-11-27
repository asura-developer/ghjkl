import { ComponentFixture, TestBed } from '@angular/core/testing';

import {RowDateTimeComponent} from './row-datetime.component';


describe('RowDatetimeComponent', () => {
  let component: RowDateTimeComponent;
  let fixture: ComponentFixture<RowDateTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RowDateTimeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RowDateTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
