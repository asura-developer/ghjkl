import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommodityTypeDetailComponent } from './commodity-type-detail.component';

describe('CommodityTypeDetailComponent', () => {
  let component: CommodityTypeDetailComponent;
  let fixture: ComponentFixture<CommodityTypeDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommodityTypeDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommodityTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
