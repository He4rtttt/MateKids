import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HomeComponent } from './home.component';
import { AvatarService } from '../../../../services/avatar.service';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let avatarService: jasmine.SpyObj<AvatarService>;

  beforeEach(async () => {
    const avatarServiceSpy = jasmine.createSpyObj('AvatarService', ['getAvatarActual'], {
      avatar$: { subscribe: jasmine.createSpy().and.returnValue({ unsubscribe: jasmine.createSpy() }) }
    });

    await TestBed.configureTestingModule({
      imports: [HomeComponent, RouterTestingModule],
      providers: [
        { provide: AvatarService, useValue: avatarServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    avatarService = TestBed.inject(AvatarService) as jasmine.SpyObj<AvatarService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with no selected avatar', () => {
    expect(component.avatarSeleccionado).toBeNull();
  });
});
