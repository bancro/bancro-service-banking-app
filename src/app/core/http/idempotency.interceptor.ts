/** Angular Imports */
import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';

/** rxjs Imports */
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, shareReplay, tap } from 'rxjs/operators';

/**
 * Protects mutating API requests against duplicate submission and ambiguous network retries.
 *
 * Fineract supports the Idempotency-Key request header. This interceptor supplies a key for
 * mutations that do not already provide one, shares one in-flight request for identical
 * submissions, and reuses the same key after an ambiguous transport/gateway failure so a
 * retry cannot create a second completed command.
 */
@Injectable()
export class IdempotencyInterceptor implements HttpInterceptor {
  private readonly inFlight = new Map<string, Observable<HttpEvent<any>>>();
  private readonly retryKeys = new Map<string, string>();

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.shouldProtect(request)) {
      return next.handle(request);
    }

    const fingerprint = this.fingerprint(request);
    const existing = this.inFlight.get(fingerprint);
    if (existing) {
      return existing;
    }

    const suppliedKey = request.headers.get('Idempotency-Key');
    const idempotencyKey = suppliedKey || this.retryKeys.get(fingerprint) || this.createKey();
    const protectedRequest = suppliedKey
      ? request
      : request.clone({
          setHeaders: { 'Idempotency-Key': idempotencyKey },
        });

    const sharedRequest = next.handle(protectedRequest).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          this.retryKeys.delete(fingerprint);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (this.isAmbiguousFailure(error)) {
          this.retryKeys.set(fingerprint, idempotencyKey);
        } else {
          this.retryKeys.delete(fingerprint);
        }
        return throwError(error);
      }),
      finalize(() => this.inFlight.delete(fingerprint)),
      shareReplay(1),
    );

    this.inFlight.set(fingerprint, sharedRequest);
    return sharedRequest;
  }

  private shouldProtect(request: HttpRequest<any>): boolean {
    const method = request.method.toUpperCase();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return false;
    }

    // Keep authentication/login behavior exactly as before and avoid attaching financial
    // command semantics to file/blob uploads where request bodies are not safely fingerprinted.
    if (request.url.indexOf('/authentication') !== -1 || this.isBinaryOrMultipart(request.body)) {
      return false;
    }

    return true;
  }

  private isBinaryOrMultipart(body: any): boolean {
    if (body == null) {
      return false;
    }
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const isBlob = typeof Blob !== 'undefined' && body instanceof Blob;
    const isArrayBuffer = typeof ArrayBuffer !== 'undefined' && body instanceof ArrayBuffer;
    return isFormData || isBlob || isArrayBuffer;
  }

  private fingerprint(request: HttpRequest<any>): string {
    return `${request.method.toUpperCase()}|${request.urlWithParams}|${this.stableSerialize(request.body)}`;
  }

  private stableSerialize(value: any): string {
    if (value === null || value === undefined) {
      return String(value);
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (Array.isArray(value)) {
      return `[${value.map((item) => this.stableSerialize(item)).join(',')}]`;
    }
    if (typeof value === 'object') {
      return `{${Object.keys(value)
        .sort()
        .map((key) => `${key}:${this.stableSerialize(value[key])}`)
        .join(',')}}`;
    }
    return JSON.stringify(value);
  }

  private createKey(): string {
    const cryptoApi: any = typeof window !== 'undefined' ? window.crypto : null;
    if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
      return `BCR-${cryptoApi.randomUUID()}`;
    }
    return `BCR-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 18)}`;
  }

  private isAmbiguousFailure(error: HttpErrorResponse): boolean {
    return !error || [0, 408, 502, 503, 504].includes(error.status);
  }
}
