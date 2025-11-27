import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemChargeModalComponent } from './item-charge-modal.component';

describe('ItemChargeModalComponent', () => {
  let component: ItemChargeModalComponent;
  let fixture: ComponentFixture<ItemChargeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemChargeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ItemChargeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
