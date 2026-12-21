/** Angular Imports */
import { NgModule } from '@angular/core';

/** Custom Modules */
import { RichTextEditorComponent } from './rich-text-editor.component';
import { SharedModule } from '../shared/shared.module';
import { PipesModule } from '../pipes/pipes.module';
import { DirectivesModule } from '../directives/directives.module';
import { TemplatesRoutingModule } from './templates-routing.module';

/** Custom Components */
import { TemplatesComponent } from './templates.component';
import { ViewTemplateComponent } from './view-template/view-template.component';
import { EditTemplateComponent } from './edit-template/edit-template.component';
import { CreateTemplateComponent } from './create-template/create-template.component';

import { EmailDeliveriesComponent } from './email-deliveries/email-deliveries.component';
import { EmailPreviewComponent } from './email-preview.component';
import { EmailRulesComponent } from './email-rules/email-rules.component';
import { TemplateEditorComponent } from './template-editor.component';

/**
 * Templates Module
 *
 * Templates components should be declared here.
 */
@NgModule({
  imports: [RichTextEditorComponent, SharedModule, PipesModule, DirectivesModule, TemplatesRoutingModule],
  declarations: [
    EmailDeliveriesComponent,
    EmailPreviewComponent,
    EmailRulesComponent,
    TemplateEditorComponent,
    TemplatesComponent,
    ViewTemplateComponent,
    EditTemplateComponent,
    CreateTemplateComponent,
  ],
})
export class TemplatesModule {}
