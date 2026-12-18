import { HttpContextToken } from '@angular/common/http';

/** Requests whose owning widget renders an explicit error and retry state. */
export const BANCRO_INLINE_ERRORS = new HttpContextToken<boolean>(() => false);
