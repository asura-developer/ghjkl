import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomizeFieldsComponent } from './customize-fields.component';

describe('CustomizeFieldsComponent', () => {
  let component: CustomizeFieldsComponent;
  let fixture: ComponentFixture<CustomizeFieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomizeFieldsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomizeFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
