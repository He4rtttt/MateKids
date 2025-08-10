import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Avatar, AvatarPersonality } from '../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AvatarService {
  private avatarSeleccionado = new BehaviorSubject<Avatar | null>(null);
  avatar$ = this.avatarSeleccionado.asObservable();

  private readonly avatares: Avatar[] = [
    {
      id: 'balerian',
      name: 'Balerian',
      image: 'avatar1.png',
      personality: {
        encouragementMessages: [
          '¡Excelente trabajo! Sigues muy bien el proceso.',
          '¡Vas genial! Cada paso te acerca más a la solución.',
          '¡Perfecto! Tu razonamiento es correcto.'
        ],
        celebrationMessages: [
          '¡Increíble! ¡Has resuelto la ecuación!',
          '¡Fantástico! Eres un verdadero matemático.',
          '¡Bravo! Lo has conseguido.'
        ],
        helpMessages: [
          'Recuerda: lo que haces en un lado, debes hacerlo en el otro.',
          'Intenta separar las incógnitas de los números.',
          'Piensa paso a paso, sin prisa.'
        ],
        thinkingMessages: [
          'Hmm, veamos qué podemos hacer aquí...',
          'Analicemos este paso juntos...',
          'Creo que puedes resolverlo, ¡inténtalo!'
        ]
      }
    },
    {
      id: 'capuchina',
      name: 'Capuchina',
      image: 'avatar2.png',
      personality: {
        encouragementMessages: [
          '¡Muy bien! Estás aprendiendo rápido.',
          '¡Sigue así! Tu estrategia es correcta.',
          '¡Genial! Me gusta cómo piensas.'
        ],
        celebrationMessages: [
          '¡Wooow! ¡Eres increíble resolviendo ecuaciones!',
          '¡Súper! Has dominado este ejercicio.',
          '¡Yay! ¡Celebremos este triunfo!'
        ],
        helpMessages: [
          'Vamos paso a paso, sin complicaciones.',
          'Agrupa términos similares para simplificar.',
          'Si te confundes, respira y vuelve a intentar.'
        ],
        thinkingMessages: [
          'Mmm, interesante... ¿qué crees que sigue?',
          'Este es un buen momento para reflexionar...',
          'Tómate tu tiempo, no hay prisa.'
        ]
      }
    },
    {
      id: 'capuchino-asesino',
      name: 'Capuchino Asesino',
      image: 'avatar3.png',
      personality: {
        encouragementMessages: [
          '¡Brutal! Ese movimiento fue perfecto.',
          '¡Demoledor! Sigues destruyendo la ecuación.',
          '¡Letal! Tu técnica es imparable.'
        ],
        celebrationMessages: [
          '¡ÉPICO! ¡Has aniquilado esa ecuación!',
          '¡DEVASTADOR! Nadie puede detenerte.',
          '¡LEGENDARY! Eres el maestro de las matemáticas.'
        ],
        helpMessages: [
          'Ataca las incógnitas desde ambos flancos.',
          'Elimina obstáculos número por número.',
          'Usa tu poder matemático para conquistar.'
        ],
        thinkingMessages: [
          'Planificando el próximo ataque...',
          'Analizando las debilidades de la ecuación...',
          'Preparando la estrategia definitiva...'
        ]
      }
    }
  ];

  getAvatares(): Avatar[] {
    return this.avatares;
  }

  seleccionarAvatar(avatarId: string): void {
    const avatar = this.avatares.find(a => a.id === avatarId);
    if (avatar) {
      this.avatarSeleccionado.next(avatar);
    }
  }

  getAvatarActual(): Avatar | null {
    return this.avatarSeleccionado.value;
  }

  getRandomMessage(avatar: Avatar, type: keyof AvatarPersonality): string {
    const messages = avatar.personality[type];
    return messages[Math.floor(Math.random() * messages.length)];
  }
}
