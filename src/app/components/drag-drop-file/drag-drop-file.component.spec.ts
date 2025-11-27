import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DragDropFileComponent } from './drag-drop-file.component';

describe('MultipleFileUploadComponent', () => {
  let component: DragDropFileComponent;
  let fixture: ComponentFixture<DragDropFileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DragDropFileComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DragDropFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
