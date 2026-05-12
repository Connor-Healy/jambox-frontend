import { HttpInterceptorFn } from '@angular/common/http';

import { environment } from '../../../environments/environment';

export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  const targetsBackend =
    req.url.startsWith(environment.apiBaseUrl) || req.url.startsWith('/api');
  if (!targetsBackend) {
    return next(req);
  }
  return next(req.clone({ withCredentials: true }));
};
