import { TestBed } from '@angular/core/testing';
import { AvatarService } from './avatar.service';

describe('AvatarService', () => {
  let service: AvatarService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AvatarService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return available avatars', () => {
    const avatars = service.getAvatares();
    
    expect(avatars).toBeTruthy();
    expect(avatars.length).toBe(3);
    expect(avatars[0].name).toBe('Balerian');
    expect(avatars[1].name).toBe('Capuchina');
    expect(avatars[2].name).toBe('Capuchino Asesino');
  });

  it('should select avatar by id', () => {
    service.seleccionarAvatar('balerian');
    
    const selectedAvatar = service.getAvatarActual();
    expect(selectedAvatar).toBeTruthy();
    expect(selectedAvatar?.name).toBe('Balerian');
  });

  it('should get random messages from avatar personality', () => {
    const avatars = service.getAvatares();
    const balerian = avatars[0];
    
    const encouragementMessage = service.getRandomMessage(balerian, 'encouragementMessages');
    expect(encouragementMessage).toBeTruthy();
    expect(balerian.personality.encouragementMessages).toContain(encouragementMessage);
  });
});
