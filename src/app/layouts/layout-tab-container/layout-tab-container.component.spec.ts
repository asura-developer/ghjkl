import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayoutTabContainerComponent } from './layout-tab-container.component';

describe('LayoutTabContainerComponent', () => {
  let component: LayoutTabContainerComponent;
  let fixture: ComponentFixture<LayoutTabContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayoutTabContainerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LayoutTabContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
