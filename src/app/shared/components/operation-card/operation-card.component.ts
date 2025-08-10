import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface OperationCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  isEnabled: boolean;
  level?: number;
  color: string;
}

@Component({
  selector: 'app-operation-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div 
      class="operation-card" 
      [class.disabled]="!card.isEnabled"
      [style.--card-color]="card.color"
      (click)="onCardClick()"
      [routerLink]="card.isEnabled ? card.route : null"
      routerLinkActive="active">
      
      <div class="card-icon">
        <i [class]="'icon-' + card.icon"></i>
        <span class="icon-emoji">{{getEmojiIcon(card.icon)}}</span>
      </div>
      
      <div class="card-content">
        <h3 class="card-title">{{card.title}}</h3>
        <p class="card-description">{{card.description}}</p>
        
        <div class="card-level" *ngIf="card.level">
          <span class="level-label">Nivel {{card.level}}</span>
        </div>
      </div>
      
      <div class="card-arrow" *ngIf="card.isEnabled">
        <span>→</span>
      </div>
      
      <div class="card-lock" *ngIf="!card.isEnabled">
        <span>🔒</span>
      </div>
    </div>
  `,
  styles: [`
    .operation-card {
      background: linear-gradient(135deg, var(--card-color), var(--card-color)dd);
      border-radius: 20px;
      padding: 24px;
      margin: 12px;
      min-height: 180px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      border: 3px solid transparent;
      position: relative;
      overflow: hidden;
    }

    .operation-card:hover:not(.disabled) {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
      border-color: var(--card-color);
    }

    .operation-card.disabled {
      background: linear-gradient(135deg, #cccccc, #aaaaaa);
      cursor: not-allowed;
      opacity: 0.6;
    }

    .operation-card.active {
      border-color: #007bff;
      box-shadow: 0 0 20px rgba(0, 123, 255, 0.3);
    }

    .card-icon {
      font-size: 4rem;
      margin-bottom: 16px;
      position: relative;
    }

    .icon-emoji {
      font-size: 4rem;
    }

    .card-content {
      flex: 1;
      width: 100%;
    }

    .card-title {
      font-size: 1.5rem;
      font-weight: bold;
      color: white;
      margin: 0 0 8px 0;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    }

    .card-description {
      font-size: 0.9rem;
      color: rgba(255, 255, 255, 0.9);
      margin: 0 0 16px 0;
      line-height: 1.4;
    }

    .card-level {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 15px;
      padding: 4px 12px;
      display: inline-block;
    }

    .level-label {
      font-size: 0.8rem;
      font-weight: bold;
      color: white;
    }

    .card-arrow, .card-lock {
      position: absolute;
      top: 16px;
      right: 16px;
      font-size: 1.5rem;
      color: rgba(255, 255, 255, 0.8);
    }

    .card-arrow span {
      animation: bounce-right 2s infinite;
    }

    @keyframes bounce-right {
      0%, 20%, 50%, 80%, 100% {
        transform: translateX(0);
      }
      40% {
        transform: translateX(5px);
      }
      60% {
        transform: translateX(3px);
      }
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .operation-card {
        margin: 8px;
        padding: 20px;
        min-height: 160px;
      }
      
      .card-icon {
        font-size: 3rem;
      }
      
      .card-title {
        font-size: 1.3rem;
      }
    }
  `]
})
export class OperationCardComponent {
  @Input() card!: OperationCard;
  @Output() cardClicked = new EventEmitter<OperationCard>();

  onCardClick(): void {
    if (this.card.isEnabled) {
      this.cardClicked.emit(this.card);
    }
  }

  getEmojiIcon(iconName: string): string {
    const iconMap: { [key: string]: string } = {
      'equations': '🧮',
      'addition': '➕',
      'subtraction': '➖',
      'multiplication': '✖️',
      'division': '➗',
      'fractions': '🍕',
      'geometry': '📐',
      'statistics': '📊'
    };
    
    return iconMap[iconName] || '🎯';
  }
}
