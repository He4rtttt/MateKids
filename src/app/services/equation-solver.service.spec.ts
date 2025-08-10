import { TestBed } from '@angular/core/testing';
import { EquationSolverService } from './equation-solver.service';

describe('EquationSolverService', () => {
  let service: EquationSolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EquationSolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should generate an equation for level 1', () => {
    const equation = service.generateEquation(1);
    
    expect(equation).toBeTruthy();
    expect(equation.id).toBeTruthy();
    expect(equation.leftSide).toBeTruthy();
    expect(equation.rightSide).toBeTruthy();
    expect(equation.currentStep).toBe(0);
    expect(equation.isCompleted).toBeFalse();
  });

  it('should validate invalid moves', () => {
    const equation = service.generateEquation(1);
    const equalsToken = equation.leftSide.find(token => token.type === 'equals');
    
    if (equalsToken) {
      const validation = service.validateMove(equalsToken, { side: 'right', index: 0 });
      expect(validation.isValid).toBeFalse();
      expect(validation.message).toContain('No puedes mover el signo igual');
    }
  });
});
