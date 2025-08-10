import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Subject, takeUntil } from 'rxjs';

import { AvatarService } from '../../../../services/avatar.service';
import { EquationSolverService } from '../../../../services/equation-solver.service';
import { EquationGeneratorService } from '../../../../services/equation-generator.service';
import { Avatar } from '../../../../shared/models/user.model';
import { Token, Equation, Step, TokenType, ValidationResult, EquationStep, StepType, ValidationRule } from '../../../../shared/models/equation.model';
import { DropZoneComponent } from '../../../../shared/components/drop-zone/drop-zone.component';

@Component({
  selector: 'app-equations-game',
  templateUrl: './equations-game.component.html',
  styleUrls: ['./equations-game.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, DragDropModule, DropZoneComponent]
})
export class EquationsGameComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Game state
  currentEquation: Equation | null = null;
  currentStep: Step | null = null;
  selectedAvatar: Avatar | null = null;
  
  // UI state
  selectedTokenId?: string;
  glowingTokenId?: string;
  isLoading: boolean = false;
  showHint: boolean = false;
  showCelebration: boolean = false;
  
  // Game progress
  score: number = 0;
  level: number = 1;
  totalEquationsCompleted: number = 0;
  
  // Step history for visual progression
  stepHistory: EquationStep[] = [];
  currentStepIndex: number = 0;
  
  // Available tokens for construction
  availableTokens: Token[] = [];
  
  // Drop zone IDs for CDK
  dropListIds = ['left-zone', 'right-zone', 'token-bank'];

  constructor(
    private avatarService: AvatarService,
    private equationSolver: EquationSolverService,
    private equationGenerator: EquationGeneratorService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('🧮 EquationsGameComponent initialized!');
    
    // Verificar avatar seleccionado
    this.avatarService.avatar$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(avatar => {
      this.selectedAvatar = avatar;
      if (!avatar) {
        console.log('❌ No hay avatar seleccionado');
        this.router.navigate(['/avatar']);
        return;
      }
      this.initializeGame();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initializeGame() {
    this.isLoading = true;
    console.log('🎮 Inicializando juego de ecuaciones...');
    
    // Generar primera ecuación
    setTimeout(() => {
      this.generateNewEquation();
      this.isLoading = false;
    }, 1000);
  }

  generateNewEquation() {
    // Incrementar contador de ecuaciones
    this.totalEquationsCompleted++;
    
    // Usar el generador para crear ecuación aleatoria
    const equation = this.equationGenerator.generateRandomEquation();
    
    console.log(`🔢 Nueva ecuación generada (#${this.totalEquationsCompleted}):`, equation.originalExpression);
    console.log('📋 Pasos definidos:', equation.steps?.length || 0);
    console.log('🎯 Solución esperada:', equation.solution);
    
    this.currentEquation = equation;
    this.stepHistory = []; // Limpiar historia de pasos
    this.currentStepIndex = 0;
    
    this.setupAvailableTokens();
    this.createFirstStep();
  }

  setupAvailableTokens() {
    console.log('🔧 setupAvailableTokens called');
    console.log('📊 currentEquation:', this.currentEquation?.originalExpression);
    console.log('📋 currentStep:', this.currentStep?.stepNumber);
    
    if (!this.currentEquation || !this.currentStep) {
      console.log('⚠️ Faltan datos requeridos, usando fallback');
      this.availableTokens = this.getFallbackTokens();
      return;
    }

    // Resolver la ecuación internamente y obtener tokens específicos para el paso actual
    const requiredTokens = this.getTokensForCurrentStep();
    
    this.availableTokens = requiredTokens;

    console.log(`🎯 Tokens específicos para Paso ${this.currentStep.stepNumber}:`, 
                this.availableTokens.map(t => `${t.value}(${t.type})`));
    console.log(`📋 Instrucción: ${this.currentStep.avatarMessage}`);
    console.log(`📦 Total tokens en banco: ${this.availableTokens.length}`);
  }

  private getTokensForCurrentStep(): Token[] {
    if (!this.currentEquation || !this.currentStep) {
      console.log('⚠️ No hay ecuación o paso actual, usando tokens de fallback');
      return this.getFallbackTokens();
    }

    const stepNumber = this.currentStep.stepNumber;
    const tokens: Token[] = [];
    let index = 0;

    // Obtener la configuración específica del paso desde la ecuación generada
    const equationStep = this.currentEquation.steps?.[stepNumber - 1];
    if (!equationStep) {
      console.log('⚠️ No se encontró configuración del paso, usando fallback');
      return this.getFallbackTokens();
    }

    // Analizar qué tokens se necesitan exactamente para este paso
    const expectedTokens = this.analyzeRequiredTokens(equationStep);
    
    if (expectedTokens.length === 0) {
      console.log('⚠️ No se pudieron analizar tokens requeridos, usando fallback');
      return this.getFallbackTokens();
    }

    expectedTokens.forEach(tokenValue => {
      const tokenType = this.determineTokenType(tokenValue);
      tokens.push({
        id: `bank-${tokenValue}-${index}`,
        type: tokenType,
        value: tokenValue,
        position: { side: 'left', index: index++ },
        isDraggable: true
      });
    });

    // Siempre agregar algunos tokens de utilidad si no están ya incluidos
    this.addUtilityTokensIfNeeded(tokens, expectedTokens, index);

    console.log(`🎯 Tokens específicos generados para Paso ${stepNumber}:`, 
                tokens.map(t => `${t.value}(${t.type})`));
    
    return tokens;
  }

  private analyzeRequiredTokens(equationStep: any): string[] {
    const requiredTokens = new Set<string>();

    // Extraer tokens del lado izquierdo esperado
    const leftSideTokens = this.parseExpressionTokens(equationStep.expectedLeftSide);
    leftSideTokens.forEach(token => requiredTokens.add(token));

    // Extraer tokens del lado derecho esperado
    const rightSideTokens = this.parseExpressionTokens(equationStep.expectedRightSide);
    rightSideTokens.forEach(token => requiredTokens.add(token));

    // Extraer tokens de las reglas de validación si están disponibles
    if (equationStep.validationRules) {
      equationStep.validationRules.forEach((rule: any) => {
        if (rule.tokens) {
          rule.tokens.forEach((token: string) => requiredTokens.add(token));
        }
      });
    }

    return Array.from(requiredTokens);
  }

  private parseExpressionTokens(expression: string): string[] {
    // Dividir la expresión en tokens individuales
    return expression.split(/\s+/).filter(token => token.length > 0);
  }

  private determineTokenType(value: string): TokenType {
    if (value === 'x') return TokenType.VARIABLE;
    if (['+', '-', '*', '/', '='].includes(value)) return TokenType.OPERATOR;
    if (/^\d+$/.test(value)) return TokenType.NUMBER;
    return TokenType.NUMBER; // Default
  }

  private addUtilityTokensIfNeeded(tokens: Token[], expectedTokens: string[], startIndex: number) {
    let index = startIndex;
    
    // Asegurar que siempre tengamos la variable x
    if (!expectedTokens.includes('x') && !tokens.find(t => t.value === 'x')) {
      tokens.push({
        id: `bank-x-utility-${index}`,
        type: TokenType.VARIABLE,
        value: 'x',
        position: { side: 'left' as const, index: index++ },
        isDraggable: true
      });
    }

    // Asegurar operadores básicos si no están
    ['+', '-'].forEach(op => {
      if (!expectedTokens.includes(op) && !tokens.find(t => t.value === op)) {
        tokens.push({
          id: `bank-${op}-utility-${index}`,
          type: TokenType.OPERATOR,
          value: op,
          position: { side: 'left' as const, index: index++ },
          isDraggable: true
        });
      }
    });

    console.log('🛠️ Utility tokens added. Total tokens:', tokens.length);
  }

  private getFallbackTokens(): Token[] {
    // Tokens de respaldo si no se puede determinar específicamente
    const fallbackTokens: Token[] = [
      { id: 'bank-x-fallback', type: TokenType.VARIABLE, value: 'x', position: { side: 'left' as const, index: 0 }, isDraggable: true },
      { id: 'bank-plus-fallback', type: TokenType.OPERATOR, value: '+', position: { side: 'left' as const, index: 1 }, isDraggable: true },
      { id: 'bank-minus-fallback', type: TokenType.OPERATOR, value: '-', position: { side: 'left' as const, index: 2 }, isDraggable: true }
    ];

    // Agregar algunos números básicos
    let index = 3;
    for (let i = 0; i <= 20; i++) {
      fallbackTokens.push({
        id: `bank-${i}-fallback`,
        type: TokenType.NUMBER,
        value: i.toString(),
        position: { side: 'left' as const, index: index++ },
        isDraggable: true
      });
    }

    console.log('🔧 Usando tokens de fallback:', fallbackTokens.map(t => t.value));
    return fallbackTokens;
  }

  private getSpecificNumbersForStep(stepNumber: number): string[] {
    if (!this.currentEquation) return [];

    // Resolver la ecuación internamente para obtener los números exactos
    const solvedSteps = this.solveEquationInternally();
    const specificNumbers = new Set<string>();

    if (stepNumber <= solvedSteps.length) {
      const currentStepData = solvedSteps[stepNumber - 1];
      const nextStepData = solvedSteps[stepNumber];

      // Agregar números del paso actual
      this.extractNumbersFromString(currentStepData.rightSide).forEach(num => specificNumbers.add(num));
      this.extractNumbersFromString(currentStepData.leftSide).forEach(num => specificNumbers.add(num));

      // Si hay un siguiente paso, agregar sus números también
      if (nextStepData) {
        this.extractNumbersFromString(nextStepData.rightSide).forEach(num => specificNumbers.add(num));
        this.extractNumbersFromString(nextStepData.leftSide).forEach(num => specificNumbers.add(num));
      }

      // Agregar el resultado si está disponible
      if (currentStepData.result !== undefined) {
        specificNumbers.add(currentStepData.result.toString());
      }
    }

    const result = Array.from(specificNumbers).sort((a, b) => parseInt(a) - parseInt(b));
    console.log(`🎯 Números específicos para paso ${stepNumber}:`, result);
    
    return result;
  }

  private extractNumbersFromString(expression: string): string[] {
    const matches = expression.match(/\d+/g);
    return matches ? matches : [];
  }

  private extractNumbersFromEquation(): string[] {
    if (!this.currentEquation) return [];

    const numbers = new Set<string>();
    
    // Extraer de lado izquierdo
    this.currentEquation.leftSide.forEach(token => {
      if (token.type === TokenType.NUMBER) {
        numbers.add(token.value);
      }
    });
    
    // Extraer de lado derecho
    this.currentEquation.rightSide.forEach(token => {
      if (token.type === TokenType.NUMBER) {
        numbers.add(token.value);
      }
    });

    return Array.from(numbers);
  }

  private solveEquationInternally(): Array<{step: number, leftSide: string, rightSide: string, result?: number}> {
    if (!this.currentEquation) return [];

    const steps: Array<{step: number, leftSide: string, rightSide: string, result?: number}> = [];
    
    const leftTokens = this.currentEquation.leftSide;
    const rightTokens = this.currentEquation.rightSide;

    // Paso 1: Estado original
    const originalLeft = leftTokens.map(t => t.value).join(' ');
    const originalRight = rightTokens.map(t => t.value).join(' ');
    steps.push({
      step: 1,
      leftSide: originalLeft,
      rightSide: originalRight
    });

    // Detectar tipo de ecuación y resolver
    if (this.isSimpleLinear(leftTokens)) {
      this.solveSimpleLinear(leftTokens, rightTokens, steps);
    } else if (this.isLinearWithCoefficients(leftTokens)) {
      this.solveLinearWithCoefficients(leftTokens, rightTokens, steps);
    } else if (this.isLinearWithNegatives(leftTokens)) {
      this.solveLinearWithNegatives(leftTokens, rightTokens, steps);
    } else {
      // Fallback para otros tipos
      this.solveFallback(leftTokens, rightTokens, steps);
    }

    console.log('🧮 Ecuación resuelta internamente:', steps);
    return steps;
  }

  private isSimpleLinear(leftTokens: Token[]): boolean {
    // Patrón: x + a o x - a
    return leftTokens.length === 3 && 
           leftTokens[0].value === 'x' && 
           (leftTokens[1].value === '+' || leftTokens[1].value === '-');
  }

  private isLinearWithCoefficients(leftTokens: Token[]): boolean {
    // Patrón: ax + b (donde el primer token es un número)
    return leftTokens.length >= 3 && 
           leftTokens[0].type === TokenType.NUMBER &&
           leftTokens[1].value === 'x';
  }

  private isLinearWithNegatives(leftTokens: Token[]): boolean {
    // Patrón similar a simple linear pero con manejo especial de negativos
    return this.isSimpleLinear(leftTokens) && leftTokens[1].value === '-';
  }

  private solveSimpleLinear(leftTokens: Token[], rightTokens: Token[], steps: any[]) {
    // Tipo: x + a = b o x - a = b
    const operator = leftTokens[1].value;
    const a = parseInt(leftTokens[2].value);
    const b = parseInt(rightTokens[0].value);
    
    let solution: number;
    let operationStep: string;

    if (operator === '+') {
      solution = b - a;
      operationStep = `${b} - ${a}`;
    } else { // operator === '-'
      solution = b + a;
      operationStep = `${b} + ${a}`;
    }

    steps.push({
      step: 2,
      leftSide: 'x',
      rightSide: operationStep,
      result: solution
    });

    steps.push({
      step: 3,
      leftSide: 'x',
      rightSide: solution.toString(),
      result: solution
    });
  }

  private solveLinearWithCoefficients(leftTokens: Token[], rightTokens: Token[], steps: any[]) {
    // Verificar si es una ecuación con términos similares que necesita simplificación
    if (this.hasLikeTerms(leftTokens)) {
      this.simplifyLikeTerms(leftTokens, rightTokens, steps);
      return;
    }
    
    // Tipo: ax + b = c (ecuación estándar con coeficientes)
    const a = parseInt(leftTokens[0].value);
    const b = parseInt(leftTokens[2].value);
    const c = parseInt(rightTokens[0].value);
    
    // Paso intermedio: ax = c - b
    const intermediate = c - b;
    steps.push({
      step: 2,
      leftSide: `${a} x`,
      rightSide: `${intermediate}`,
      result: intermediate
    });

    // Paso final: x = resultado/a
    const solution = intermediate / a;
    steps.push({
      step: 3,
      leftSide: 'x',
      rightSide: solution.toString(),
      result: solution
    });
  }

  private hasLikeTerms(leftTokens: Token[]): boolean {
    // Detectar si hay términos similares como "3x - x" o "2x + x"
    let xCount = 0;
    for (let token of leftTokens) {
      if (token.value === 'x') {
        xCount++;
      }
    }
    return xCount > 1;
  }

  private simplifyLikeTerms(leftTokens: Token[], rightTokens: Token[], steps: any[]) {
    // Simplificar términos similares como "3x - x = 2x"
    let coefficient = 0;
    let isNegative = false;
    
    for (let i = 0; i < leftTokens.length; i++) {
      const token = leftTokens[i];
      
      if (token.value === 'x') {
        // Verificar si hay un coeficiente antes de x
        if (i > 0 && leftTokens[i-1].type === TokenType.NUMBER) {
          const coeff = parseInt(leftTokens[i-1].value);
          coefficient += isNegative ? -coeff : coeff;
        } else {
          // x sola tiene coeficiente 1
          coefficient += isNegative ? -1 : 1;
        }
        isNegative = false; // Reset después de procesar
      } else if (token.value === '-') {
        isNegative = true;
      } else if (token.value === '+') {
        isNegative = false;
      }
    }
    
    // Calcular el lado derecho
    const rightValue = this.evaluateExpression(rightTokens);
    
    // Agregar el paso simplificado
    steps.push({
      step: 2,
      leftSide: `${coefficient} x`,
      rightSide: rightValue.toString(),
      result: rightValue
    });
    
    // Paso final: x = resultado/coefficient
    const solution = rightValue / coefficient;
    steps.push({
      step: 3,
      leftSide: 'x',
      rightSide: solution.toString(),
      result: solution
    });
  }

  private evaluateExpression(tokens: Token[]): number {
    // Evaluar una expresión simple como "6 - 2" o "4"
    if (tokens.length === 1) {
      return parseInt(tokens[0].value);
    }
    
    let result = parseInt(tokens[0].value);
    for (let i = 1; i < tokens.length; i += 2) {
      const operator = tokens[i].value;
      const operand = parseInt(tokens[i + 1].value);
      
      if (operator === '+') {
        result += operand;
      } else if (operator === '-') {
        result -= operand;
      }
    }
    
    return result;
  }

  private solveLinearWithNegatives(leftTokens: Token[], rightTokens: Token[], steps: any[]) {
    // Similar a simple linear pero manejando negativos específicamente
    this.solveSimpleLinear(leftTokens, rightTokens, steps);
  }

  private solveFallback(leftTokens: Token[], rightTokens: Token[], steps: any[]) {
    // Manejo básico para ecuaciones no reconocidas
    const solution = this.currentEquation?.solution || 0;
    steps.push({
      step: 2,
      leftSide: 'x',
      rightSide: solution.toString(),
      result: solution
    });
  }

  private calculateStepResult(solvedSteps: any[], stepIndex: number): string {
    if (stepIndex < solvedSteps.length && solvedSteps[stepIndex].result !== undefined) {
      return solvedSteps[stepIndex].result.toString();
    }
    return '0';
  }

  createFirstStep() {
    if (!this.currentEquation || !this.selectedAvatar) return;

    if (this.currentEquation.steps && this.currentEquation.steps.length > 0) {
      const currentEquationStep = this.currentEquation.steps[this.currentEquation.currentStep - 1];
      
      this.currentStep = {
        stepNumber: currentEquationStep.stepNumber,
        description: currentEquationStep.description,
        leftSide: [...this.currentEquation.leftSide],
        rightSide: [...this.currentEquation.rightSide],
        avatarMessage: currentEquationStep.instruction,
        isCorrect: undefined
      };
    } else {
      // Fallback para ecuaciones sin pasos definidos
      this.currentStep = {
        stepNumber: 1,
        description: 'Para resolver esta ecuación, necesitas aislar la variable x.',
        leftSide: [...this.currentEquation.leftSide],
        rightSide: [...this.currentEquation.rightSide],
        avatarMessage: this.getAvatarMessage('help'),
        isCorrect: undefined
      };
    }

    // Asegurar que el banco de tokens se configure después de crear el paso
    console.log('🔧 Configurando banco de tokens después de crear el primer paso');
    this.setupAvailableTokens();
  }

  onTokenDropped(event: {token: Token, fromZone: string, toZone: string}) {
    console.log('🎯 Token dropped:', event);
    
    if (!this.currentEquation) return;

    // Manejar transferencias entre zonas
    this.handleTokenTransfer(event);
    
    // Validar automáticamente después del movimiento
    this.checkStepCompletion();
  }

  private checkStepCompletion() {
    if (!this.currentEquation || !this.currentStep) return;

    console.log('🔍 Auto-checking step completion...');

    if (this.currentEquation.steps && this.currentEquation.steps.length > 0) {
      const currentEquationStep = this.currentEquation.steps[this.currentEquation.currentStep - 1];
      const isValid = this.validateStepAgainstRules(currentEquationStep);

      if (isValid) {
        console.log('✅ Step completed automatically!');
        this.handleCorrectStep();
      }
    }
  }

  private handleTokenTransfer(event: {token: Token, fromZone: string, toZone: string}) {
    const { token, fromZone, toZone } = event;
    
    console.log(`🔄 Handling transfer: ${token.value} from ${fromZone} to ${toZone}`);
    
    // Si viene del banco de tokens, crear una copia
    if (fromZone === 'token-bank') {
      const newToken = { ...token, id: 'moved-' + Date.now() };
      
      if (toZone === 'left-zone') {
        this.currentEquation!.leftSide.push(newToken);
      } else if (toZone === 'right-zone') {
        this.currentEquation!.rightSide.push(newToken);
      }
    } 
    // Si se devuelve un token al banco (desde left-zone o right-zone)
    else if ((fromZone === 'left-zone' || fromZone === 'right-zone') && toZone === 'token-bank') {
      console.log(`🔙 Returning token ${token.value} to bank from ${fromZone}`);
      
      // Remover del origen
      if (fromZone === 'left-zone') {
        this.currentEquation!.leftSide = this.currentEquation!.leftSide.filter(t => t.id !== token.id);
        console.log('✅ Token removed from left side');
      } else if (fromZone === 'right-zone') {
        this.currentEquation!.rightSide = this.currentEquation!.rightSide.filter(t => t.id !== token.id);
        console.log('✅ Token removed from right side');
      }
      
      // Agregar el token de vuelta al banco disponible
      // Solo si no es un token original del banco (los que tienen id sin 'moved-')
      if (token.id.startsWith('moved-')) {
        // Crear un token limpio para el banco
        const bankToken: Token = {
          ...token,
          id: `bank-${token.type}-${token.value}-${Date.now()}`,
          position: { side: 'left' as const, index: this.availableTokens.length },
          isDraggable: true
        };
        this.availableTokens.push(bankToken);
        console.log('✅ Token returned to bank:', bankToken);
      } else {
        // Es un token original, asegurarse de que permanezca en el banco
        if (!this.availableTokens.find(t => t.id === token.id)) {
          const bankToken: Token = {
            ...token,
            position: { side: 'left' as const, index: this.availableTokens.length },
            isDraggable: true
          };
          this.availableTokens.push(bankToken);
          console.log('✅ Original token restored to bank:', bankToken);
        }
      }
    }
    // Si es transferencia entre left-zone y right-zone
    else if ((fromZone === 'left-zone' || fromZone === 'right-zone') && 
             (toZone === 'left-zone' || toZone === 'right-zone')) {
      
      // Remover del origen
      if (fromZone === 'left-zone') {
        this.currentEquation!.leftSide = this.currentEquation!.leftSide.filter(t => t.id !== token.id);
      } else if (fromZone === 'right-zone') {
        this.currentEquation!.rightSide = this.currentEquation!.rightSide.filter(t => t.id !== token.id);
      }
      
      // Agregar al destino
      if (toZone === 'left-zone') {
        this.currentEquation!.leftSide.push(token);
      } else if (toZone === 'right-zone') {
        this.currentEquation!.rightSide.push(token);
      }
    }
    
    console.log('✅ Transfer completed. Updated equation:', this.currentEquation);
  }
  
  private validateStepAgainstRules(equationStep: EquationStep): boolean {
    console.log('🚀 Validating step:', equationStep.stepNumber, 'Rules:', equationStep.validationRules);
    
    for (const rule of equationStep.validationRules) {
      const isValid = this.checkValidationRule(rule);
      console.log('📋 Rule result:', rule, 'Valid:', isValid);
      
      if (!isValid) {
        console.log('❌ Step validation failed on rule:', rule);
        return false;
      }
    }
    
    console.log('✅ All rules passed for step:', equationStep.stepNumber);
    return true;
  }

  private checkValidationRule(rule: ValidationRule): boolean {
    switch (rule.type) {
      case 'has_tokens':
        return this.checkHasTokens(rule);
      case 'correct_order':
        return this.checkCorrectOrder(rule);
      case 'correct_operation':
        return this.checkCorrectOperation(rule);
      default:
        return false;
    }
  }

  private checkHasTokens(rule: ValidationRule): boolean {
    if (!rule.tokens) return false;

    const getSideTokens = (side: 'left' | 'right') => {
      return side === 'left' ? this.currentEquation!.leftSide : this.currentEquation!.rightSide;
    };

    if (rule.side === 'both') {
      // Verificar ambos lados
      const leftTokens = getSideTokens('left').map(t => t.value);
      const rightTokens = getSideTokens('right').map(t => t.value);
      const allTokens = [...leftTokens, ...rightTokens];
      
      console.log('🔍 Validating BOTH sides:', { expected: rule.tokens, actual: allTokens });
      return rule.tokens.every(token => allTokens.includes(token));
    } else {
      // Verificar un lado específico
      const sideTokens = getSideTokens(rule.side).map(t => t.value);
      const hasAllTokens = rule.tokens.every(token => sideTokens.includes(token));
      const hasCorrectLength = sideTokens.length === rule.tokens.length;
      
      console.log(`🔍 Validating ${rule.side} side:`, { 
        expected: rule.tokens, 
        actual: sideTokens,
        hasAllTokens,
        hasCorrectLength,
        result: hasAllTokens && hasCorrectLength
      });
      
      return hasAllTokens && hasCorrectLength;
    }
  }

  private checkCorrectOrder(rule: ValidationRule): boolean {
    // Implementar validación de orden si es necesaria
    return true;
  }

  private checkCorrectOperation(rule: ValidationRule): boolean {
    // Implementar validación de operaciones si es necesaria
    return true;
  }

  private getIncorrectStepMessage(equationStep: EquationStep): string {
    switch (equationStep.stepType) {
      case StepType.SEPARATE_TERMS:
        return 'Recuerda: debes separar las incógnitas (x) de los números. ¡Intenta mover los tokens para que las x estén en un lado y los números en el otro!';
      case StepType.SOLVE_OPERATIONS:
        return 'Necesitas resolver las operaciones aritméticas. ¡Calcula el resultado y arrastra el token correcto!';
      case StepType.ISOLATE_VARIABLE:
        return 'Ya casi terminas! Asegúrate de que la variable esté aislada correctamente.';
      default:
        return 'Revisa tu respuesta e inténtalo de nuevo.';
    }
  }

  handleCorrectStep() {
    if (!this.currentStep || !this.selectedAvatar || !this.currentEquation) return;

    this.currentStep.isCorrect = true;
    this.currentStep.avatarMessage = this.getAvatarMessage('encouragement');
    this.glowCorrectTokens();
    
    // Agregar paso actual a la historia antes de avanzar
    this.addCurrentStepToHistory();
    
    // Avanzar al siguiente paso después de un momento
    setTimeout(() => {
      this.advanceToNextStep();
    }, 2000);
  }

  private advanceToNextStep() {
    if (!this.currentEquation) return;

    // Verificar si hay más pasos
    if (this.currentEquation.currentStep < this.currentEquation.totalSteps) {
      this.currentEquation.currentStep++;
      console.log(`📈 Avanzando al paso ${this.currentEquation.currentStep} de ${this.currentEquation.totalSteps}`);
      
      // Crear el siguiente paso
      if (this.currentEquation.steps && this.currentEquation.steps.length > 0) {
        const nextEquationStep = this.currentEquation.steps[this.currentEquation.currentStep - 1];
        this.currentStep = {
          stepNumber: nextEquationStep.stepNumber,
          description: nextEquationStep.description,
          leftSide: [...this.currentEquation.leftSide],
          rightSide: [...this.currentEquation.rightSide],
          avatarMessage: nextEquationStep.instruction,
          isCorrect: undefined
        };
        
        // Notificar al usuario del avance
        if (this.selectedAvatar) {
          setTimeout(() => {
            if (this.currentStep) {
              this.currentStep.avatarMessage = `¡Excelente! Ahora vamos al ${nextEquationStep.description}`;
            }
          }, 500);
        }

        // Regenerar banco de tokens para el nuevo paso
        this.setupAvailableTokens();
      } else {
        // Fallback para ecuaciones sin pasos definidos
        this.currentStep = {
          stepNumber: this.currentEquation.currentStep,
          description: `Paso ${this.currentEquation.currentStep}`,
          leftSide: [...this.currentEquation.leftSide],
          rightSide: [...this.currentEquation.rightSide],
          avatarMessage: 'Continúa resolviendo la ecuación.',
          isCorrect: undefined
        };
      }
    } else {
      // Ecuación completada
      this.completeEquation();
    }
  }

  private completeEquation() {
    if (!this.currentEquation) return;
    
    this.currentEquation.isCompleted = true;
    console.log('🎉 Equation completed!');
    
    // Mostrar celebración
    this.showCelebration = true;
    
    // Después de la celebración, permitir al usuario avanzar manualmente
    setTimeout(() => {
      this.showCelebration = false;
      // El usuario puede hacer clic en "Siguiente Ejercicio" cuando esté listo
    }, 3000);
  }

  nextStep() {
    if (!this.currentEquation) return;

    if (this.currentEquation.currentStep < this.currentEquation.totalSteps) {
      this.currentEquation.currentStep++;
      this.createSecondStep();
    } else {
      this.completeEquation();
    }
  }

  createSecondStep() {
    if (!this.currentEquation || !this.selectedAvatar) return;

    // Simplificar: x = 4
    this.currentEquation.leftSide = [
      { 
        id: 'final-x', 
        type: TokenType.VARIABLE, 
        value: 'x', 
        position: { side: 'left', index: 0 }, 
        isDraggable: false 
      }
    ];
    
    this.currentEquation.rightSide = [
      { 
        id: 'final-4', 
        type: TokenType.NUMBER, 
        value: '4', 
        position: { side: 'right', index: 0 }, 
        isDraggable: false 
      }
    ];

    this.currentStep = {
      stepNumber: 2,
      description: '¡Perfecto! Has aislado x y encontrado la solución.',
      leftSide: [...this.currentEquation.leftSide],
      rightSide: [...this.currentEquation.rightSide],
      avatarMessage: this.getAvatarMessage('celebration'),
      isCorrect: true
    };

    this.showCelebration = true;
    setTimeout(() => this.completeEquation(), 3000);
  }

  onTokenSelected(token: Token) {
    this.selectedTokenId = this.selectedTokenId === token.id ? undefined : token.id;
    console.log('🎯 Token seleccionado:', token);
  }

  showHintMessage() {
    this.showHint = true;
    if (this.currentStep && this.selectedAvatar) {
      this.currentStep.avatarMessage = this.getAvatarMessage('help');
    }
    
    setTimeout(() => {
      this.showHint = false;
    }, 5000);
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  private glowCorrectTokens() {
    // Destacar tokens correctos
    this.glowingTokenId = this.selectedTokenId;
    setTimeout(() => {
      this.glowingTokenId = undefined;
    }, 2000);
  }

  private getAvatarMessage(type: 'encouragement' | 'celebration' | 'help' | 'thinking'): string {
    if (!this.selectedAvatar) return '';
    
    return this.avatarService.getRandomMessage(this.selectedAvatar, type + 'Messages' as any);
  }

  showDropFeedback() {
    // Mostrar feedback visual temporal
    setTimeout(() => {
      console.log('✨ Drop feedback shown');
      this.updateEquationDisplay();
    }, 100);
  }

  private updateEquationDisplay() {
    if (!this.currentEquation) return;
    
    // Actualizar la expresión mostrada
    const leftExpression = this.currentEquation.leftSide.map(t => t.value).join(' ');
    const rightExpression = this.currentEquation.rightSide.map(t => t.value).join(' ');
    
    console.log(`📝 Equation: ${leftExpression} = ${rightExpression}`);
  }

  private addCurrentStepToHistory() {
    if (!this.currentEquation || !this.currentStep) return;

    // Crear representación del paso actual
    const leftSideExpression = this.currentEquation.leftSide.map(t => t.value).join(' ');
    const rightSideExpression = this.currentEquation.rightSide.map(t => t.value).join(' ');

    const stepHistory: EquationStep = {
      stepNumber: this.currentStep.stepNumber,
      stepType: this.getStepTypeFromNumber(this.currentStep.stepNumber),
      description: this.currentStep.description,
      instruction: this.currentStep.avatarMessage || '',
      expectedLeftSide: leftSideExpression,
      expectedRightSide: rightSideExpression,
      validationRules: []
    };

    this.stepHistory.push(stepHistory);
    this.currentStepIndex = this.stepHistory.length - 1;

    console.log(`📚 Paso ${stepHistory.stepNumber} agregado a la historia:`, 
               `${stepHistory.expectedLeftSide} = ${stepHistory.expectedRightSide}`);
  }

  private getStepTypeFromNumber(stepNumber: number): StepType {
    switch (stepNumber) {
      case 1: return StepType.SEPARATE_TERMS;
      case 2: return StepType.SOLVE_OPERATIONS;
      case 3: return StepType.ISOLATE_VARIABLE;
      default: return StepType.SEPARATE_TERMS;
    }
  }

  // Método para obtener la historia de pasos para mostrar en la UI
  getStepHistoryDisplay(): string[] {
    return this.stepHistory.map(step => 
      `${step.expectedLeftSide} = ${step.expectedRightSide}`
    );
  }

  // Método para generar nueva ecuación (botón "Siguiente Ejercicio")
  nextExercise() {
    console.log(`🔄 Generando ejercicio #${this.totalEquationsCompleted + 1}`);
    this.generateNewEquation();
  }
}
