import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from '../shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { ServerSelectorComponent } from './server-selector.component';

describe('ServerSelectorComponent', () => {
  let fixture: ComponentFixture<ServerSelectorComponent>;
  let settings: any;
  beforeEach(async () => {
    settings = {
      servers: ['https://first.example.test', 'https://second.example.test'],
      server: 'https://second.example.test',
      setServer: jasmine.createSpy('setServer'),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [{ provide: SettingsService, useValue: settings }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(ServerSelectorComponent);
  });
  it('should create using the configured server list and current choice', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.serverSelector.value).toBe(settings.server);
    expect(fixture.nativeElement.querySelector('mat-select')).toBeTruthy();
    expect(settings.setServer).not.toHaveBeenCalled();
  });
  it('selects the sole configured server without displaying a redundant selector', () => {
    settings.servers = ['https://first.example.test'];
    fixture.detectChanges();
    expect(settings.setServer).toHaveBeenCalledWith('https://first.example.test');
    expect(fixture.nativeElement.querySelector('mat-select')).toBeNull();
  });
  it('applies a selected configured server', () => {
    fixture.detectChanges();
    fixture.componentInstance.serverSelector.setValue('https://first.example.test');
    fixture.componentInstance.setServer();
    expect(settings.setServer).toHaveBeenCalledWith('https://first.example.test');
  });
});
