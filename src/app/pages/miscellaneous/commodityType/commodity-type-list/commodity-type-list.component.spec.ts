import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommodityTypeListComponent } from './commodity-type-list.component';

describe('CommodityTypeListComponent', () => {
  let component: CommodityTypeListComponent;
  let fixture: ComponentFixture<CommodityTypeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommodityTypeListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommodityTypeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
