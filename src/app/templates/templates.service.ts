/** Angular Imports */
import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';

/** rxjs Imports */
import { Observable } from 'rxjs';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

/**
 * Templates service.
 */
@Injectable({
  providedIn: 'root',
})
export class TemplatesService {
  /**
   * @param {HttpClient} http Http Client to send requests.
   */
  constructor(private http: HttpClient) {}

  /**
   * @returns {Observable<any>} Templates data
   */
  getTemplates(): Observable<any> {
    return this.http.get('/templates', { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param templateId Template ID.
   * @returns {Observable<any>} Fetches Template.
   */
  getTemplate(templateId: string): Observable<any> {
    return this.http.get(`/templates/${templateId}`, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @returns {Observable<any>}.
   */
  getCreateTemplateData(): Observable<any> {
    return this.http.get('/templates/template', { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param templateId Template Id.
   * @returns {Observable<any>}.
   */
  getEditTemplateData(templateId: string): Observable<any> {
    return this.http.get(`/templates/${templateId}/template`, {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }

  /**
   * @param templateData Template to be created.
   * @param templateId Template Id.
   * @returns {Observable<any>}.
   */
  createTemplate(templateData: any): Observable<any> {
    return this.http.post(`/templates`, templateData, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param templateData Templete Data to be edited.
   * @param templateId Template Id.
   * @returns {Observable<any>}.
   */
  updateTemplate(templateData: any, templateId: any): Observable<any> {
    return this.http.put(`/templates/${templateId}`, templateData, {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }

  /**
   * @param templateId Template ID.
   * @returns {Observable<any>}
   */
  deleteTemplate(templateId: string): Observable<any> {
    return this.http.delete(`/templates/${templateId}`, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }
}
