import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContainerSizeModalComponent } from './container-size-modal.component';

describe('ContainerSizeModalComponent', () => {
  let component: ContainerSizeModalComponent;
  let fixture: ComponentFixture<ContainerSizeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContainerSizeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ContainerSizeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
