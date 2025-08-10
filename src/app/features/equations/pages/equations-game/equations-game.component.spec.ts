import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EquationsGameComponent } from './equations-game.component';

describe('EquationsGameComponent', () => {
  let component: EquationsGameComponent;
  let fixture: ComponentFixture<EquationsGameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquationsGameComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EquationsGameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
