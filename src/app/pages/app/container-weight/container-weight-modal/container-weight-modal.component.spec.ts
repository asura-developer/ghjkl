import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContainerWeightModalComponent } from './container-weight-modal.component';

describe('ContainerWeightModalComponent', () => {
  let component: ContainerWeightModalComponent;
  let fixture: ComponentFixture<ContainerWeightModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContainerWeightModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ContainerWeightModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
