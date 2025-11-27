import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentTypeAheadComponent } from './agent-type-ahead.component';

describe('AgentTypeAheadComponent', () => {
  let component: AgentTypeAheadComponent;
  let fixture: ComponentFixture<AgentTypeAheadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AgentTypeAheadComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AgentTypeAheadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
