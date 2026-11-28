import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Compromissos } from './compromissos';

describe('Compromissos', () => {
  let component: Compromissos;
  let fixture: ComponentFixture<Compromissos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Compromissos],
    }).compileComponents();

    fixture = TestBed.createComponent(Compromissos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
