import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellSalesTeamTitleComponent } from './cell-sales-team-title.component';

describe('CellSalesTeamTitleComponent', () => {
  let component: CellSalesTeamTitleComponent;
  let fixture: ComponentFixture<CellSalesTeamTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellSalesTeamTitleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CellSalesTeamTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
