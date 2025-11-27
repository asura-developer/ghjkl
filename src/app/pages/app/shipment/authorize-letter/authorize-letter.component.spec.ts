import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthorizeLetterComponent } from './authorize-letter.component';

describe('AuthorizeLetterComponent', () => {
  let component: AuthorizeLetterComponent;
  let fixture: ComponentFixture<AuthorizeLetterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AuthorizeLetterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AuthorizeLetterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
