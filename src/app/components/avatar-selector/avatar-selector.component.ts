import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarService } from '../../services/avatar.service';
import { Avatar } from '../../shared/models/user.model';

@Component({
  selector: 'app-avatar-selector',
  templateUrl: './avatar-selector.component.html',
  styleUrls: ['./avatar-selector.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class AvatarSelectorComponent {
  @Output() avatarSelected = new EventEmitter<string>();
  
  avatars: Avatar[] = [];

  constructor(private avatarService: AvatarService) {
    this.avatars = this.avatarService.getAvatares();
  }

  seleccionar(avatarId: string) {
    this.avatarService.seleccionarAvatar(avatarId);
    this.avatarSelected.emit(avatarId);
  }
}
