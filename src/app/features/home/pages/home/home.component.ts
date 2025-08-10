import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AvatarService } from '../../../../services/avatar.service';
import { Avatar } from '../../../../shared/models/user.model';
import { OperationCardComponent, OperationCard } from '../../../../shared/components/operation-card/operation-card.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, OperationCardComponent]
})
export class HomeComponent implements OnInit {
  avatarSeleccionado: Avatar | null = null;
  availableOperations: OperationCard[] = [
    {
      id: 'equations',
      title: 'Ecuaciones Básicas',
      description: 'Aprende a resolver ecuaciones de primer grado paso a paso',
      icon: 'equations',
      route: '/ecuaciones',
      isEnabled: true,
      level: 1,
      color: '#667eea'
    },
    {
      id: 'addition',
      title: 'Suma y Resta',
      description: 'Practica operaciones básicas con números enteros',
      icon: 'addition',
      route: '/suma-resta',
      isEnabled: false, // Próximamente
      level: 1,
      color: '#4ECDC4'
    },
    {
      id: 'multiplication',
      title: 'Multiplicación',
      description: 'Domina las tablas de multiplicar jugando',
      icon: 'multiplication',
      route: '/multiplicacion',
      isEnabled: false, // Próximamente
      level: 2,
      color: '#FF8E53'
    },
    {
      id: 'fractions',
      title: 'Fracciones',
      description: 'Comprende las fracciones de manera visual',
      icon: 'fractions',
      route: '/fracciones',
      isEnabled: false, // Próximamente
      level: 3,
      color: '#A855F7'
    }
  ];

  constructor(
    private avatarService: AvatarService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('🏠 HomeComponent initialized!');
    this.avatarService.avatar$.subscribe(avatar => {
      this.avatarSeleccionado = avatar;
      console.log('👤 Avatar seleccionado:', avatar);
    });
  }

  // Método para navegar al selector de avatar
  navegarAAvatar() {
    this.router.navigate(['/avatar']);
  }

  // Método para navegar al juego de ecuaciones
  navegarAEcuaciones() {
    if (this.avatarSeleccionado) {
      this.router.navigate(['/ecuaciones']);
    } else {
      // Redirigir a selección de avatar
      console.log('⚠️ Selecciona un avatar primero');
      this.navegarAAvatar();
    }
  }

  // Método para manejar clicks en las cards de operaciones
  onOperationClick(operation: OperationCard) {
    if (!this.avatarSeleccionado && operation.isEnabled) {
      // Si no hay avatar seleccionado, redirigir a selección
      console.log('⚠️ Selecciona un avatar antes de jugar');
      this.navegarAAvatar();
      return;
    }

    if (operation.isEnabled) {
      console.log('🎮 Navegando a:', operation.route);
      this.router.navigate([operation.route]);
    } else {
      console.log('🔒 Operación no disponible aún:', operation.title);
    }
  }
}
