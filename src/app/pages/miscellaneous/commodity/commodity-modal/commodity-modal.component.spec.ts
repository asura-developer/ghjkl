import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommodityModalComponent } from './commodity-modal.component';

describe('CommodityModalComponent', () => {
  let component: CommodityModalComponent;
  let fixture: ComponentFixture<CommodityModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommodityModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommodityModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
