import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmericanCargocareBillOfLoadingComponent } from './american-cargocare-bill-of-loading.component';

describe('AmericanCargocareBillOfLoadingComponent', () => {
  let component: AmericanCargocareBillOfLoadingComponent;
  let fixture: ComponentFixture<AmericanCargocareBillOfLoadingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AmericanCargocareBillOfLoadingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AmericanCargocareBillOfLoadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
