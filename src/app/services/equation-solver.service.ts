import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Equation, Token, TokenType, Step, ValidationResult, Position } from '../shared/models/equation.model';

@Injectable({
  providedIn: 'root'
})
export class EquationSolverService {
  private currentEquation = new BehaviorSubject<Equation | null>(null);
  currentEquation$ = this.currentEquation.asObservable();

  private currentStep = new BehaviorSubject<Step | null>(null);
  currentStep$ = this.currentStep.asObservable();

  /**
   * Genera una nueva ecuación basada en el nivel de dificultad
   */
  generateEquation(level: number = 1): Equation {
    const equations = this.getEquationsByLevel(level);
    const randomEquation = equations[Math.floor(Math.random() * equations.length)];
    
    const equation: Equation = {
      id: this.generateId(),
      originalExpression: randomEquation.expression,
      leftSide: this.parseExpression(randomEquation.left),
      rightSide: this.parseExpression(randomEquation.right),
      currentStep: 0,
      totalSteps: randomEquation.steps,
      isCompleted: false,
      solution: randomEquation.solution
    };

    this.currentEquation.next(equation);
    this.generateFirstStep(equation);
    return equation;
  }

  /**
   * Valida un movimiento de drag & drop
   */
  validateMove(fromToken: Token, toPosition: Position): ValidationResult {
    const equation = this.currentEquation.value;
    if (!equation) {
      return { isValid: false, message: 'No hay ecuación activa' };
    }

    // Lógica de validación básica
    if (fromToken.type === TokenType.EQUALS) {
      return { isValid: false, message: 'No puedes mover el signo igual' };
    }

    // Validar movimientos válidos según las reglas matemáticas
    if (this.isValidMathematicalMove(fromToken, toPosition, equation)) {
      const nextStep = this.calculateNextStep(equation, fromToken, toPosition);
      return {
        isValid: true,
        message: 'Movimiento correcto',
        nextStep
      };
    }

    return { isValid: false, message: 'Movimiento no válido. Recuerda: lo que haces en un lado, debes hacerlo en el otro.' };
  }

  /**
   * Aplica un movimiento válido y actualiza la ecuación
   */
  applyMove(validation: ValidationResult): void {
    if (validation.isValid && validation.nextStep) {
      this.currentStep.next(validation.nextStep);
      this.updateEquation(validation.nextStep);
    }
  }

  /**
   * Obtiene las ecuaciones predefinidas por nivel
   */
  private getEquationsByLevel(level: number) {
    const equations = {
      1: [
        { expression: '2x + 10 = x + 30', left: '2x + 10', right: 'x + 30', steps: 3, solution: 20 },
        { expression: '3x + 5 = 2x + 15', left: '3x + 5', right: '2x + 15', steps: 3, solution: 10 },
        { expression: 'x + 7 = 2x - 3', left: 'x + 7', right: '2x - 3', steps: 3, solution: 10 },
        { expression: '4x - 8 = 2x + 12', left: '4x - 8', right: '2x + 12', steps: 3, solution: 10 }
      ],
      2: [
        { expression: '5x - 15 = 3x + 25', left: '5x - 15', right: '3x + 25', steps: 4, solution: 20 },
        { expression: '2x + 18 = 4x - 6', left: '2x + 18', right: '4x - 6', steps: 4, solution: 12 }
      ]
    };

    return equations[level as keyof typeof equations] || equations[1];
  }

  /**
   * Parsea una expresión matemática en tokens
   */
  private parseExpression(expression: string): Token[] {
    // Remover espacios y separar en tokens
    const cleanExpression = expression.replace(/\s/g, '');
    const tokens: Token[] = [];
    let currentIndex = 0;

    // Parser simple para expresiones lineales
    const regex = /([+-]?\d*)?([a-z])?|([+-])|(\d+)/g;
    let match;
    let position = 0;

    while ((match = regex.exec(cleanExpression)) !== null) {
      if (match[1] || match[2]) {
        // Variable con coeficiente
        const coefficient = match[1] ? match[1].replace('+', '') : '1';
        if (coefficient !== '0') {
          if (coefficient !== '1' && coefficient !== '-1') {
            tokens.push({
              id: this.generateId(),
              type: TokenType.NUMBER,
              value: coefficient,
              position: { side: 'left', index: position++ },
              isDraggable: true
            });
          }
          
          if (match[2]) {
            tokens.push({
              id: this.generateId(),
              type: TokenType.VARIABLE,
              value: match[2],
              position: { side: 'left', index: position++ },
              isDraggable: true
            });
          }
        }
      } else if (match[3]) {
        // Operador
        tokens.push({
          id: this.generateId(),
          type: TokenType.OPERATOR,
          value: match[3],
          position: { side: 'left', index: position++ },
          isDraggable: false
        });
      } else if (match[4]) {
        // Número
        tokens.push({
          id: this.generateId(),
          type: TokenType.NUMBER,
          value: match[4],
          position: { side: 'left', index: position++ },
          isDraggable: true
        });
      }
    }

    return tokens;
  }

  /**
   * Valida si un movimiento es matemáticamente correcto
   */
  private isValidMathematicalMove(token: Token, newPosition: Position, equation: Equation): boolean {
    // Reglas básicas de validación
    // 1. Si mueves algo de un lado al otro, debe cambiar de signo
    // 2. Los términos similares se pueden combinar
    // 3. Se puede factorizar o simplificar

    return true; // Implementación simplificada para demo
  }

  /**
   * Calcula el siguiente paso basado en el movimiento
   */
  private calculateNextStep(equation: Equation, movedToken: Token, newPosition: Position): Step {
    return {
      stepNumber: equation.currentStep + 1,
      description: this.getStepDescription(movedToken, newPosition),
      leftSide: [...equation.leftSide], // Copia para la demostración
      rightSide: [...equation.rightSide],
      avatarMessage: this.getAvatarMessage(equation.currentStep + 1)
    };
  }

  /**
   * Actualiza la ecuación con el nuevo paso
   */
  private updateEquation(step: Step): void {
    const equation = this.currentEquation.value;
    if (equation) {
      equation.currentStep = step.stepNumber;
      equation.leftSide = step.leftSide;
      equation.rightSide = step.rightSide;
      
      if (step.stepNumber >= equation.totalSteps) {
        equation.isCompleted = true;
      }
      
      this.currentEquation.next(equation);
    }
  }

  /**
   * Genera el primer paso de la ecuación
   */
  private generateFirstStep(equation: Equation): void {
    const firstStep: Step = {
      stepNumber: 0,
      description: 'Ecuación inicial',
      leftSide: equation.leftSide,
      rightSide: equation.rightSide,
      avatarMessage: '¡Perfecto! Vamos a resolver esta ecuación paso a paso. Recuerda: separa las incógnitas de los números.'
    };
    
    this.currentStep.next(firstStep);
  }

  /**
   * Obtiene la descripción del paso
   */
  private getStepDescription(token: Token, position: Position): string {
    if (position.side !== token.position.side) {
      return `Moviste ${token.value} al otro lado de la ecuación`;
    }
    return `Reorganizaste los términos`;
  }

  /**
   * Obtiene el mensaje del avatar para el paso actual
   */
  private getAvatarMessage(stepNumber: number): string {
    const messages = [
      '¡Excelente! Sigue así.',
      'Perfecto, estás simplificando bien.',
      '¡Genial! Ya casi tienes la solución.',
      '¡Increíble! Has resuelto la ecuación.'
    ];
    
    return messages[Math.min(stepNumber - 1, messages.length - 1)];
  }

  /**
   * Genera un ID único
   */
  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}
