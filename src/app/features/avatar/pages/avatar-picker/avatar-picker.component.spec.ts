import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AvatarPickerComponent } from './avatar-picker.component';
import { AvatarService } from '../../../../services/avatar.service';
import { of } from 'rxjs';

describe('AvatarPickerComponent', () => {
  let component: AvatarPickerComponent;
  let fixture: ComponentFixture<AvatarPickerComponent>;
  let avatarService: jasmine.SpyObj<AvatarService>;

  beforeEach(async () => {
    const avatarServiceSpy = jasmine.createSpyObj('AvatarService', ['getAvatarActual', 'getAvatares'], {
      avatar$: of(null)
    });
    avatarServiceSpy.getAvatares.and.returnValue([]);

    await TestBed.configureTestingModule({
      imports: [AvatarPickerComponent, RouterTestingModule],
      providers: [
        { provide: AvatarService, useValue: avatarServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AvatarPickerComponent);
    component = fixture.componentInstance;
    avatarService = TestBed.inject(AvatarService) as jasmine.SpyObj<AvatarService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check if avatar is selected', () => {
    avatarService.getAvatarActual.and.returnValue(null);
    expect(component.hasSelectedAvatar()).toBeFalse();
  });
});
