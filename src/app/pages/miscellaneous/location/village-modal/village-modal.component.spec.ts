import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VillageModalComponent } from './village-modal.component';

describe('VillageModalComponent', () => {
  let component: VillageModalComponent;
  let fixture: ComponentFixture<VillageModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VillageModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(VillageModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
