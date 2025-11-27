import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VillageDetailComponent } from './village-detail.component';

describe('VillageDetailComponent', () => {
  let component: VillageDetailComponent;
  let fixture: ComponentFixture<VillageDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VillageDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(VillageDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
