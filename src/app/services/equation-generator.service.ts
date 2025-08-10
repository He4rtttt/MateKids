import { Injectable } from '@angular/core';
import { Token, TokenType, Equation, EquationStep, StepType } from '../shared/models/equation.model';

@Injectable({
  providedIn: 'root'
})
export class EquationGeneratorService {

  private exerciseNumber = 1;

  generateRandomEquation(): Equation {
    const equations = [
      this.generateSimpleLinearEquation(),
      this.generateLinearWithCoefficients(),
      this.generateLinearWithNegatives(),
      this.generateLinearBothSides()
    ];

    // Seleccionar ecuación basada en el número de ejercicio
    const equationType = (this.exerciseNumber - 1) % equations.length;
    const equation = equations[equationType];
    
    // Asignar número de ejercicio
    equation.id = `exercise-${this.exerciseNumber}`;
    
    this.exerciseNumber++;
    return equation;
  }

  // Tipo 1: x + a = b (Ejemplo: x + 3 = 7)
  private generateSimpleLinearEquation(): Equation {
    const a = this.randomInt(1, 10);
    const solution = this.randomInt(1, 15);
    const b = solution + a;

    return {
      id: 'temp',
      originalExpression: `x + ${a} = ${b}`,
      leftSide: [
        { id: 'x1', type: TokenType.VARIABLE, value: 'x', position: { side: 'left', index: 0 }, isDraggable: true },
        { id: 'op1', type: TokenType.OPERATOR, value: '+', position: { side: 'left', index: 1 }, isDraggable: true },
        { id: 'num1', type: TokenType.NUMBER, value: a.toString(), position: { side: 'left', index: 2 }, isDraggable: true }
      ],
      rightSide: [
        { id: 'num2', type: TokenType.NUMBER, value: b.toString(), position: { side: 'right', index: 0 }, isDraggable: true }
      ],
      currentStep: 1,
      totalSteps: 2,
      isCompleted: false,
      solution: solution,
      steps: [
        {
          stepNumber: 1,
          stepType: StepType.SEPARATE_TERMS,
          description: `Paso 1: Separa la variable x`,
          instruction: `Arrastra para que quede: x = ${b} - ${a}`,
          expectedLeftSide: 'x',
          expectedRightSide: `${b} - ${a}`,
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: ['x'] },
            { type: 'has_tokens', side: 'right', tokens: [b.toString(), '-', a.toString()] }
          ]
        },
        {
          stepNumber: 2,
          stepType: StepType.SOLVE_OPERATIONS,
          description: `Paso 2: Resuelve la operación`,
          instruction: `Calcula ${b} - ${a} = ${solution}`,
          expectedLeftSide: 'x',
          expectedRightSide: solution.toString(),
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: ['x'] },
            { type: 'has_tokens', side: 'right', tokens: [solution.toString()] }
          ]
        }
      ]
    };
  }

  // Tipo 2: ax + b = c (Ejemplo: 2x + 5 = 11)
  private generateLinearWithCoefficients(): Equation {
    const a = this.randomInt(2, 5);
    const b = this.randomInt(1, 8);
    const solution = this.randomInt(1, 10);
    const c = a * solution + b;

    return {
      id: 'temp',
      originalExpression: `${a}x + ${b} = ${c}`,
      leftSide: [
        { id: 'coef1', type: TokenType.NUMBER, value: a.toString(), position: { side: 'left', index: 0 }, isDraggable: true },
        { id: 'x1', type: TokenType.VARIABLE, value: 'x', position: { side: 'left', index: 1 }, isDraggable: true },
        { id: 'op1', type: TokenType.OPERATOR, value: '+', position: { side: 'left', index: 2 }, isDraggable: true },
        { id: 'num1', type: TokenType.NUMBER, value: b.toString(), position: { side: 'left', index: 3 }, isDraggable: true }
      ],
      rightSide: [
        { id: 'num2', type: TokenType.NUMBER, value: c.toString(), position: { side: 'right', index: 0 }, isDraggable: true }
      ],
      currentStep: 1,
      totalSteps: 3,
      isCompleted: false,
      solution: solution,
      steps: [
        {
          stepNumber: 1,
          stepType: StepType.SEPARATE_TERMS,
          description: `Paso 1: Separa números de variables`,
          instruction: `Arrastra para que quede: ${a}x = ${c} - ${b}`,
          expectedLeftSide: `${a}x`,
          expectedRightSide: `${c} - ${b}`,
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: [a.toString(), 'x'] },
            { type: 'has_tokens', side: 'right', tokens: [c.toString(), '-', b.toString()] }
          ]
        },
        {
          stepNumber: 2,
          stepType: StepType.SOLVE_OPERATIONS,
          description: `Paso 2: Resuelve la resta`,
          instruction: `Calcula ${c} - ${b} = ${c - b}`,
          expectedLeftSide: `${a}x`,
          expectedRightSide: (c - b).toString(),
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: [a.toString(), 'x'] },
            { type: 'has_tokens', side: 'right', tokens: [(c - b).toString()] }
          ]
        },
        {
          stepNumber: 3,
          stepType: StepType.ISOLATE_VARIABLE,
          description: `Paso 3: Despeja x`,
          instruction: `Divide entre ${a}: x = ${c - b}/${a} = ${solution}`,
          expectedLeftSide: 'x',
          expectedRightSide: solution.toString(),
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: ['x'] },
            { type: 'has_tokens', side: 'right', tokens: [solution.toString()] }
          ]
        }
      ]
    };
  }

  // Tipo 3: x - a = b (Ejemplo: x - 4 = 6)
  private generateLinearWithNegatives(): Equation {
    const a = this.randomInt(1, 8);
    const solution = this.randomInt(5, 15);
    const b = solution - a;

    return {
      id: 'temp',
      originalExpression: `x - ${a} = ${b}`,
      leftSide: [
        { id: 'x1', type: TokenType.VARIABLE, value: 'x', position: { side: 'left', index: 0 }, isDraggable: true },
        { id: 'op1', type: TokenType.OPERATOR, value: '-', position: { side: 'left', index: 1 }, isDraggable: true },
        { id: 'num1', type: TokenType.NUMBER, value: a.toString(), position: { side: 'left', index: 2 }, isDraggable: true }
      ],
      rightSide: [
        { id: 'num2', type: TokenType.NUMBER, value: b.toString(), position: { side: 'right', index: 0 }, isDraggable: true }
      ],
      currentStep: 1,
      totalSteps: 2,
      isCompleted: false,
      solution: solution,
      steps: [
        {
          stepNumber: 1,
          stepType: StepType.SEPARATE_TERMS,
          description: `Paso 1: Separa la variable`,
          instruction: `Arrastra para que quede: x = ${b} + ${a}`,
          expectedLeftSide: 'x',
          expectedRightSide: `${b} + ${a}`,
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: ['x'] },
            { type: 'has_tokens', side: 'right', tokens: [b.toString(), '+', a.toString()] }
          ]
        },
        {
          stepNumber: 2,
          stepType: StepType.SOLVE_OPERATIONS,
          description: `Paso 2: Suma los números`,
          instruction: `Calcula ${b} + ${a} = ${solution}`,
          expectedLeftSide: 'x',
          expectedRightSide: solution.toString(),
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: ['x'] },
            { type: 'has_tokens', side: 'right', tokens: [solution.toString()] }
          ]
        }
      ]
    };
  }

  // Tipo 4: ax + b = cx + d (Ejemplo: 3x + 2 = x + 8)
  private generateLinearBothSides(): Equation {
    const a = this.randomInt(2, 4);
    const c = 1;
    const solution = this.randomInt(1, 8);
    const b = this.randomInt(1, 6);
    const d = (a - c) * solution + b;

    return {
      id: 'temp',
      originalExpression: `${a}x + ${b} = x + ${d}`,
      leftSide: [
        { id: 'coef1', type: TokenType.NUMBER, value: a.toString(), position: { side: 'left', index: 0 }, isDraggable: true },
        { id: 'x1', type: TokenType.VARIABLE, value: 'x', position: { side: 'left', index: 1 }, isDraggable: true },
        { id: 'op1', type: TokenType.OPERATOR, value: '+', position: { side: 'left', index: 2 }, isDraggable: true },
        { id: 'num1', type: TokenType.NUMBER, value: b.toString(), position: { side: 'left', index: 3 }, isDraggable: true }
      ],
      rightSide: [
        { id: 'x2', type: TokenType.VARIABLE, value: 'x', position: { side: 'right', index: 0 }, isDraggable: true },
        { id: 'op2', type: TokenType.OPERATOR, value: '+', position: { side: 'right', index: 1 }, isDraggable: true },
        { id: 'num2', type: TokenType.NUMBER, value: d.toString(), position: { side: 'right', index: 2 }, isDraggable: true }
      ],
      currentStep: 1,
      totalSteps: 3,
      isCompleted: false,
      solution: solution,
      steps: [
        {
          stepNumber: 1,
          stepType: StepType.SEPARATE_TERMS,
          description: `Paso 1: Agrupa las variables`,
          instruction: `Arrastra para que quede: ${a}x - x = ${d} - ${b}`,
          expectedLeftSide: `${a}x - x`,
          expectedRightSide: `${d} - ${b}`,
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: [a.toString(), 'x', '-', 'x'] },
            { type: 'has_tokens', side: 'right', tokens: [d.toString(), '-', b.toString()] }
          ]
        },
        {
          stepNumber: 2,
          stepType: StepType.COMBINE_LIKE_TERMS,
          description: `Paso 2: Simplifica ambos lados`,
          instruction: `Simplifica: ${a - c}x = ${d - b}`,
          expectedLeftSide: `${a - c}x`,
          expectedRightSide: (d - b).toString(),
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: [(a - c).toString(), 'x'] },
            { type: 'has_tokens', side: 'right', tokens: [(d - b).toString()] }
          ]
        },
        {
          stepNumber: 3,
          stepType: StepType.ISOLATE_VARIABLE,
          description: `Paso 3: Despeja x`,
          instruction: `Divide entre ${a - c}: x = ${solution}`,
          expectedLeftSide: 'x',
          expectedRightSide: solution.toString(),
          validationRules: [
            { type: 'has_tokens', side: 'left', tokens: ['x'] },
            { type: 'has_tokens', side: 'right', tokens: [solution.toString()] }
          ]
        }
      ]
    };
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  getCurrentExerciseNumber(): number {
    return this.exerciseNumber - 1;
  }

  resetExerciseCount(): void {
    this.exerciseNumber = 1;
  }
}
