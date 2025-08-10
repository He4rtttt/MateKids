import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AvatarSelectorComponent } from '../../../../components/avatar-selector/avatar-selector.component';
import { AvatarService } from '../../../../services/avatar.service';

@Component({
  selector: 'app-avatar-picker',
  standalone: true,
  imports: [AvatarSelectorComponent],
  template: `
    <h1>Selecciona tu Avatar</h1>
    <app-avatar-selector (avatarSelected)="onAvatarSelected()"></app-avatar-selector>
    <div style="margin-top: 20px;">
      <button (click)="goHome()" [disabled]="!hasSelectedAvatar()">
        Continuar al Home
      </button>
    </div>
  `,
  styles: [`
    button {
      padding: 10px 20px;
      font-size: 16px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
    }
    
    button:disabled {
      background-color: #ccc;
      cursor: not-allowed;
    }
  `]
})
export class AvatarPickerComponent {
  
  constructor(
    private router: Router,
    private avatarService: AvatarService
  ) {}

  onAvatarSelected(): void {
    // El avatar ya se seleccionó en el servicio
  }

  hasSelectedAvatar(): boolean {
    return this.avatarService.getAvatarActual() !== null;
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }
}
