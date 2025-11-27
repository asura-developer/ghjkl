import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GmtTimezoneModalComponent } from './gmt-timezone-modal.component';

describe('GmtTimezoneModalComponent', () => {
  let component: GmtTimezoneModalComponent;
  let fixture: ComponentFixture<GmtTimezoneModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GmtTimezoneModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(GmtTimezoneModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
