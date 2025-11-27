import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesMarketingHomeComponent } from './sales-marketing-home.component';

describe('SalesMarketingHomeComponent', () => {
  let component: SalesMarketingHomeComponent;
  let fixture: ComponentFixture<SalesMarketingHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SalesMarketingHomeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SalesMarketingHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
