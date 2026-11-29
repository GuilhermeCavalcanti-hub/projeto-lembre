import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../servicos/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

    if (
        !req.url.startsWith('/api/') ||
        req.url.startsWith('/api/auth/')
    ) {
        return next(req);
    }

    const auth = inject(AuthService);
    const token = auth.getToken();

    if (token) {

        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });

    }

    return next(req).pipe(

        catchError(erro => {

            if (erro.status === 401) {
                auth.sair();
            }

            return throwError(() => erro);

        })

    );

};