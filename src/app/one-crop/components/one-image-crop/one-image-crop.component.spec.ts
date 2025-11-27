import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OneImageCropComponent } from './one-image-crop.component';

describe('OneImageCropComponent', () => {
  let component: OneImageCropComponent;
  let fixture: ComponentFixture<OneImageCropComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OneImageCropComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OneImageCropComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
