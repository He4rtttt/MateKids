import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarSelectorComponent } from './avatar-selector.component';
import { AvatarService } from '../../services/avatar.service';

describe('AvatarSelectorComponent', () => {
  let component: AvatarSelectorComponent;
  let fixture: ComponentFixture<AvatarSelectorComponent>;
  let avatarService: jasmine.SpyObj<AvatarService>;

  beforeEach(async () => {
    const avatarServiceSpy = jasmine.createSpyObj('AvatarService', ['getAvatares', 'seleccionarAvatar']);
    avatarServiceSpy.getAvatares.and.returnValue([
      { id: 'test', name: 'Test Avatar', image: 'test.png', personality: { encouragementMessages: [], celebrationMessages: [], helpMessages: [], thinkingMessages: [] } }
    ]);

    await TestBed.configureTestingModule({
      imports: [AvatarSelectorComponent],
      providers: [
        { provide: AvatarService, useValue: avatarServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AvatarSelectorComponent);
    component = fixture.componentInstance;
    avatarService = TestBed.inject(AvatarService) as jasmine.SpyObj<AvatarService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load avatars on initialization', () => {
    expect(component.avatars.length).toBe(1);
    expect(component.avatars[0].name).toBe('Test Avatar');
  });

  it('should select avatar and emit event', () => {
    spyOn(component.avatarSelected, 'emit');
    
    component.seleccionar('test');
    
    expect(avatarService.seleccionarAvatar).toHaveBeenCalledWith('test');
    expect(component.avatarSelected.emit).toHaveBeenCalledWith('test');
  });
});
