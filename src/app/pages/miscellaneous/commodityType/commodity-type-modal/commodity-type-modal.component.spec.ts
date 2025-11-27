import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommodityTypeModalComponent } from './commodity-type-modal.component';

describe('CommodityTypeModalComponent', () => {
  let component: CommodityTypeModalComponent;
  let fixture: ComponentFixture<CommodityTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommodityTypeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommodityTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
