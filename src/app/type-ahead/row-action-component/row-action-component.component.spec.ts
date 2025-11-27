import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RowActionComponentComponent } from './row-action-component.component';

describe('RowActionComponentComponent', () => {
  let component: RowActionComponentComponent;
  let fixture: ComponentFixture<RowActionComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RowActionComponentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RowActionComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
