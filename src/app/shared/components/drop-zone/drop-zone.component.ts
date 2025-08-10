import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDropList, CdkDragDrop, transferArrayItem, moveItemInArray } from '@angular/cdk/drag-drop';
import { Token } from '../../../shared/models/equation.model';
import { TokenComponent } from '../token/token.component';

@Component({
  selector: 'app-drop-zone',
  standalone: true,
  imports: [CommonModule, CdkDropList, TokenComponent],
  template: `
    <div 
      class="drop-zone"
      [class.highlight]="isHighlighted"
      [class.active]="tokens.length > 0"
      [class.disabled]="isDisabled"
      cdkDropList
      [id]="dropListId"
      [cdkDropListData]="tokens"
      [cdkDropListConnectedTo]="connectedDropLists"
      [cdkDropListDisabled]="isDisabled"
      (cdkDropListDropped)="onDrop($event)">
      
      <!-- Zone header -->
      <div class="zone-header" *ngIf="title">
        <span class="zone-title">{{title}}</span>
        <span class="zone-indicator" [class]="'indicator-' + side">{{getZoneIcon()}}</span>
      </div>
      
      <!-- Tokens container -->
      <div class="tokens-container">
        <app-token
          *ngFor="let token of tokens; trackBy: trackByToken"
          [token]="token"
          [isSelected]="selectedTokenId === token.id"
          [isDisabled]="isDisabled"
          [isGlowing]="glowingTokenId === token.id"
          (tokenClick)="onTokenClick($event)">
        </app-token>
        
        <!-- Empty zone placeholder -->
        <div *ngIf="tokens.length === 0" class="empty-placeholder">
          <div class="placeholder-content">
            <span class="placeholder-icon">{{getPlaceholderIcon()}}</span>
            <span class="placeholder-text">{{getPlaceholderText()}}</span>
          </div>
        </div>
      </div>
      
      <!-- Drop hint -->
      <div class="drop-hint" [class.visible]="isHighlighted">
        <span>{{getDropHint()}}</span>
      </div>
    </div>
  `,
  styles: [`
    .drop-zone {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(240, 248, 255, 0.9));
      border: 3px dashed #cbd5e0;
      border-radius: 20px;
      padding: 20px;
      margin: 10px;
      min-height: 120px;
      transition: all 0.3s ease;
      position: relative;
      backdrop-filter: blur(10px);
    }

    .drop-zone.highlight {
      border-color: #4ECDC4;
      background: linear-gradient(135deg, rgba(78, 205, 196, 0.1), rgba(68, 160, 141, 0.1));
      box-shadow: 0 0 20px rgba(78, 205, 196, 0.3);
      transform: scale(1.02);
    }

    .drop-zone.active {
      border-style: solid;
      border-color: #4ECDC4;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.95));
    }

    .drop-zone.disabled {
      opacity: 0.5;
      border-color: #e2e8f0;
      background: linear-gradient(135deg, rgba(226, 232, 240, 0.5), rgba(203, 213, 224, 0.5));
    }

    .zone-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid rgba(78, 205, 196, 0.2);
    }

    .zone-title {
      font-weight: bold;
      font-size: 1.1rem;
      color: #4a5568;
    }

    .zone-indicator {
      padding: 4px 12px;
      border-radius: 15px;
      font-size: 0.9rem;
      font-weight: bold;
      color: white;
    }

    .indicator-left {
      background: linear-gradient(135deg, #4ECDC4, #44A08D);
    }

    .indicator-right {
      background: linear-gradient(135deg, #FF8E53, #FF6B6B);
    }

    .tokens-container {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      min-height: 60px;
      align-items: center;
    }

    .empty-placeholder {
      width: 100%;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px dashed rgba(78, 205, 196, 0.3);
      border-radius: 15px;
      background: rgba(78, 205, 196, 0.05);
    }

    .placeholder-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      color: #a0aec0;
    }

    .placeholder-icon {
      font-size: 1.5rem;
    }

    .placeholder-text {
      font-size: 0.9rem;
      font-weight: 500;
    }

    .drop-hint {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(78, 205, 196, 0.9);
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: bold;
      font-size: 0.9rem;
      opacity: 0;
      transition: opacity 0.3s ease;
      pointer-events: none;
      z-index: 10;
    }

    .drop-hint.visible {
      opacity: 1;
    }

    /* CDK Drop List States */
    .cdk-drop-list-receiving {
      background: linear-gradient(135deg, rgba(78, 205, 196, 0.15), rgba(68, 160, 141, 0.15));
    }

    .cdk-drop-list-dragging .cdk-drag {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-placeholder {
      opacity: 0.4;
      border: 2px dashed #4ECDC4;
      background: transparent;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .drop-zone {
        padding: 15px;
        margin: 8px;
        min-height: 100px;
      }
      
      .zone-header {
        margin-bottom: 12px;
      }
      
      .zone-title {
        font-size: 1rem;
      }
      
      .tokens-container {
        gap: 6px;
        min-height: 50px;
      }
      
      .empty-placeholder {
        height: 50px;
      }
    }
  `]
})
export class DropZoneComponent {
  @Input() dropListId: string = '';
  @Input() title: string = '';
  @Input() side: 'left' | 'right' = 'left';
  @Input() tokens: Token[] = [];
  @Input() connectedDropLists: string[] = [];
  @Input() isHighlighted: boolean = false;
  @Input() isDisabled: boolean = false;
  @Input() selectedTokenId?: string;
  @Input() glowingTokenId?: string;
  
  @Output() tokensChange = new EventEmitter<Token[]>();
  @Output() tokenDropped = new EventEmitter<{token: Token, fromZone: string, toZone: string}>();
  @Output() tokenSelected = new EventEmitter<Token>();

  onDrop(event: CdkDragDrop<Token[]>) {
    console.log('🎯 Drop event received:', {
      previousContainer: event.previousContainer.id,
      container: event.container.id,
      dropListId: this.dropListId,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      item: event.item.data
    });

    const token = event.item.data as Token;
    const fromZone = this.getZoneIdFromContainerId(event.previousContainer.id);
    const toZone = this.dropListId || event.container.id;
    
    if (event.previousContainer === event.container) {
      // Reordenar dentro de la misma zona
      console.log('📋 Reordering within same zone');
      moveItemInArray(this.tokens, event.previousIndex, event.currentIndex);
      this.tokensChange.emit(this.tokens);
    } else {
      // Mover entre zonas diferentes
      console.log(`📤 Moving token from ${fromZone} to ${toZone}`);
      
      // Primero emitir el evento para que el componente padre lo maneje
      this.tokenDropped.emit({ token, fromZone, toZone });
      
      console.log('✅ Token drop event emitted');
    }
  }

  private getZoneIdFromContainerId(containerId: string): string {
    // Mapear los IDs generados por CDK a nuestros IDs conocidos
    // Este es un workaround hasta que encontremos una forma mejor
    const dropZones = document.querySelectorAll('[cdkDropList]');
    for (let i = 0; i < dropZones.length; i++) {
      const element = dropZones[i] as HTMLElement;
      if (element.id === containerId) {
        // Buscar el componente padre app-drop-zone y obtener su dropListId
        const dropZoneComponent = element.closest('app-drop-zone');
        if (dropZoneComponent) {
          const dropListId = dropZoneComponent.getAttribute('dropListId');
          if (dropListId) return dropListId;
        }
      }
    }
    
    // Fallback: intentar extraer de los IDs conocidos
    if (containerId.includes('left')) return 'left-zone';
    if (containerId.includes('right')) return 'right-zone';
    if (containerId.includes('bank')) return 'token-bank';
    
    return containerId;
  }

  onTokenClick(token: Token) {
    this.tokenSelected.emit(token);
  }

  trackByToken(index: number, token: Token): string {
    return token.id;
  }

  getZoneIcon(): string {
    return this.side === 'left' ? '⬅️' : '➡️';
  }

  getPlaceholderIcon(): string {
    return this.side === 'left' ? '📥' : '📤';
  }

  getPlaceholderText(): string {
    if (this.side === 'left') {
      return 'Arrastra aquí los términos del lado izquierdo';
    } else {
      return 'Arrastra aquí los términos del lado derecho';
    }
  }

  getDropHint(): string {
    return 'Suelta aquí';
  }

  private moveItemInArray(array: any[], fromIndex: number, toIndex: number): void {
    const from = this.clamp(fromIndex, array.length - 1);
    const to = this.clamp(toIndex, array.length - 1);

    if (from === to) {
      return;
    }

    const target = array[from];
    const delta = to < from ? -1 : 1;

    for (let i = from; i !== to; i += delta) {
      array[i] = array[i + delta];
    }

    array[to] = target;
  }

  private clamp(value: number, max: number): number {
    return Math.max(0, Math.min(max, value));
  }
}
