import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDrag, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Token, TokenType } from '../../../shared/models/equation.model';

@Component({
  selector: 'app-token',
  standalone: true,
  imports: [CommonModule, CdkDrag],
  template: `
    <div 
      class="token"
      [class]="'token-' + token.type"
      [class.selected]="isSelected"
      [class.disabled]="isDisabled"
      cdkDrag
      [cdkDragDisabled]="isDisabled"
      [cdkDragData]="token"
      (click)="onTokenClick()"
      [style.--token-color]="getTokenColor()">
      
      <!-- Token content -->
      <div class="token-content">
        <span class="token-value">{{getDisplayValue()}}</span>
        <div *ngIf="token.coefficient && token.coefficient !== 1" class="coefficient">
          {{token.coefficient}}
        </div>
      </div>
      
      <!-- Token effects -->
      <div class="token-glow" [class.active]="isGlowing"></div>
    </div>
  `,
  styles: [`
    .token {
      position: relative;
      background: linear-gradient(135deg, var(--token-color), color-mix(in srgb, var(--token-color) 80%, white));
      border: 3px solid var(--token-color);
      border-radius: 15px;
      padding: 12px 16px;
      margin: 4px;
      cursor: grab;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
      user-select: none;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 60px;
      min-height: 50px;
      font-weight: bold;
      color: white;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }

    .token:hover:not(.disabled) {
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
    }

    .token.cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .token.cdk-drag-placeholder {
      opacity: 0.5;
      transform: scale(0.8);
    }

    .token.disabled {
      opacity: 0.5;
      cursor: not-allowed;
      filter: grayscale(50%);
    }

    .token.selected {
      border-color: #FFD700;
      box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
    }

    /* Token types */
    .token-number {
      --token-color: #4ECDC4;
    }

    .token-variable {
      --token-color: #FF6B6B;
    }

    .token-operator {
      --token-color: #A855F7;
      border-radius: 50%;
      min-width: 50px;
      min-height: 50px;
      justify-content: center;
    }

    .token-equals {
      --token-color: #FF8E53;
      border-radius: 8px;
    }

    .token-content {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .token-value {
      font-size: 1.2rem;
      font-weight: bold;
      text-align: center;
    }

    .coefficient {
      font-size: 0.9rem;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      padding: 2px 6px;
      margin-left: 4px;
    }

    .token-glow {
      position: absolute;
      top: -3px;
      left: -3px;
      right: -3px;
      bottom: -3px;
      border-radius: 18px;
      background: linear-gradient(45deg, #FFD700, #FF8E53, #FF6B6B, #A855F7);
      opacity: 0;
      transition: opacity 0.3s ease;
      z-index: -1;
      animation: rotate 2s linear infinite;
    }

    .token-glow.active {
      opacity: 0.7;
    }

    @keyframes rotate {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Animation when dragging */
    .cdk-drag-preview {
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
      transform: rotate(5deg);
    }

    .cdk-drag-animating {
      transition: transform 300ms cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .token {
        padding: 10px 12px;
        min-width: 50px;
        min-height: 45px;
      }
      
      .token-value {
        font-size: 1.1rem;
      }
    }
  `]
})
export class TokenComponent {
  @Input() token!: Token;
  @Input() isSelected: boolean = false;
  @Input() isDisabled: boolean = false;
  @Input() isGlowing: boolean = false;
  @Output() tokenClick = new EventEmitter<Token>();
  @Output() tokenDragStart = new EventEmitter<Token>();
  @Output() tokenDragEnd = new EventEmitter<Token>();

  onTokenClick() {
    if (!this.isDisabled) {
      this.tokenClick.emit(this.token);
    }
  }

  getDisplayValue(): string {
    switch (this.token.type) {
      case TokenType.NUMBER:
        return this.token.value.toString();
      case TokenType.VARIABLE:
        return this.token.value.toString();
      case TokenType.OPERATOR:
        return this.getOperatorSymbol(this.token.value.toString());
      case TokenType.EQUALS:
        return '=';
      default:
        return this.token.value.toString();
    }
  }

  getOperatorSymbol(operator: string): string {
    const symbols: { [key: string]: string } = {
      '+': '+',
      '-': '−',
      '*': '×',
      '/': '÷',
      'add': '+',
      'subtract': '−',
      'multiply': '×',
      'divide': '÷'
    };
    return symbols[operator] || operator;
  }

  getTokenColor(): string {
    switch (this.token.type) {
      case TokenType.NUMBER:
        return '#4ECDC4';
      case TokenType.VARIABLE:
        return '#FF6B6B';
      case TokenType.OPERATOR:
        return '#A855F7';
      case TokenType.EQUALS:
        return '#FF8E53';
      default:
        return '#999999';
    }
  }
}
