import { SharedModule } from 'app/shared/shared.module';
import { RichTextEditorComponent } from '../rich-text-editor.component';
import { TemplateEditorComponent } from 'app/templates/template-editor.component';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTemplateComponent } from './edit-template.component';

describe('EditTemplateComponent', () => {
  let component: EditTemplateComponent;
  let fixture: ComponentFixture<EditTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule, RichTextEditorComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      declarations: [EditTemplateComponent, TemplateEditorComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
