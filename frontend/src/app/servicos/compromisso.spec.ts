import { TestBed } from '@angular/core/testing';
import { Compromisso } from './compromisso';

describe('Compromisso', () => {
  let service: Compromisso;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Compromisso);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
