import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IncoTermModalComponent } from './inco-term-modal.component';

describe('IncoTermModalComponent', () => {
  let component: IncoTermModalComponent;
  let fixture: ComponentFixture<IncoTermModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncoTermModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IncoTermModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
