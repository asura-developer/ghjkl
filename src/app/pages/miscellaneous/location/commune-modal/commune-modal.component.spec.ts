import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommuneModalComponent } from './commune-modal.component';

describe('CommuneModalComponent', () => {
  let component: CommuneModalComponent;
  let fixture: ComponentFixture<CommuneModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommuneModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommuneModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
