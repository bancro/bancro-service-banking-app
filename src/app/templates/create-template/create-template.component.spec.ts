import { SharedModule } from 'app/shared/shared.module';
import { RichTextEditorComponent } from '../rich-text-editor.component';
import { TemplateEditorComponent } from 'app/templates/template-editor.component';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateTemplateComponent } from './create-template.component';

describe('CreateTemplateComponent', () => {
  let component: CreateTemplateComponent;
  let fixture: ComponentFixture<CreateTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule, RichTextEditorComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      declarations: [CreateTemplateComponent, TemplateEditorComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
