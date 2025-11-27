import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseTableComponentComponent } from './base-table-component.component';

describe('BaseTableComponentComponent', () => {
  let component: BaseTableComponentComponent;
  let fixture: ComponentFixture<BaseTableComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseTableComponentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BaseTableComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
