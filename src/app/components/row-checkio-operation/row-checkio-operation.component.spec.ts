import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RowCheckIOOperationComponent } from './row-checkio-operation.component';


describe('RowCheckIOOperationComponent', () => {
  let component: RowCheckIOOperationComponent;
  let fixture: ComponentFixture<RowCheckIOOperationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RowCheckIOOperationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RowCheckIOOperationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
