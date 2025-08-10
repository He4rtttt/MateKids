export interface Token {
  id: string;
  type: TokenType;
  value: string;
  position: Position;
  isDraggable: boolean;
  coefficient?: number; // Optional coefficient for variables
}

export enum TokenType {
  NUMBER = 'number',
  VARIABLE = 'variable',
  OPERATOR = 'operator',
  EQUALS = 'equals'
}

export interface Position {
  side: 'left' | 'right';
  index: number;
}

export interface Equation {
  id: string;
  originalExpression: string;
  leftSide: Token[];
  rightSide: Token[];
  currentStep: number;
  totalSteps: number;
  isCompleted: boolean;
  solution?: number;
  steps?: EquationStep[]; // Array de pasos definidos para esta ecuación (opcional)
}

export interface EquationStep {
  stepNumber: number;
  stepType: StepType;
  description: string;
  instruction: string;
  expectedLeftSide: string; // Expresión esperada del lado izquierdo
  expectedRightSide: string; // Expresión esperada del lado derecho
  validationRules: ValidationRule[];
}

export enum StepType {
  SEPARATE_TERMS = 'separate_terms', // Separar incógnitas de números
  COMBINE_LIKE_TERMS = 'combine_like_terms', // Combinar términos similares
  SOLVE_OPERATIONS = 'solve_operations', // Resolver operaciones aritméticas
  ISOLATE_VARIABLE = 'isolate_variable' // Aislar la variable final
}

export interface ValidationRule {
  type: 'has_tokens' | 'correct_order' | 'correct_operation';
  side: 'left' | 'right' | 'both';
  tokens?: string[]; // Tokens esperados
  operation?: string; // Operación esperada
}

export interface Step {
  stepNumber: number;
  description: string;
  leftSide: Token[];
  rightSide: Token[];
  avatarMessage: string;
  isCorrect?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  message: string;
  nextStep?: Step;
}
