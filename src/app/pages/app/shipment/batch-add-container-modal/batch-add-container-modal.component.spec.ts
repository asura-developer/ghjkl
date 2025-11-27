import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchAddContainerModalComponent } from './batch-add-container-modal.component';

describe('BatchAddContainerModalComponent', () => {
  let component: BatchAddContainerModalComponent;
  let fixture: ComponentFixture<BatchAddContainerModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BatchAddContainerModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BatchAddContainerModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
