import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '../services/auth';
import { BehaviorSubject, catchError, filter, switchMap, throwError } from 'rxjs';

let isRefreshing = false;
let refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const isRefreshRequest = req.url.includes('auth/refresh-token');
  const token = auth.getToken();

  if (token && !isRefreshRequest) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  //next(req) #observable 1. original api request ko actually backend bhejta hai
  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401 && !isRefreshRequest) {
        if (isRefreshing) {
          return refreshTokenSubject.pipe(
            filter((newToken) => newToken !== null),
            switchMap((newToken) => {
              const newRequest = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`,
                },
              });

              return next(newRequest);
            }),
          );
        }
        // resets therefreshTokenSubject value to null $ new refresh cycle start karna aur waiting requests ko batana ki abhi new access token available nahi hai.
        refreshTokenSubject.next(null);
        isRefreshing = true;
        //auth.refreshToken() Observable #2 The refresh API request.
        return auth.refreshToken().pipe(
          switchMap((response) => {
            auth.saveToken(response.accessToken);
            auth.saveRefreshToken(response.refreshToken);
            // New access token ko waiting requests ke saath share karna (refreshTokenSubject) = behaviour subject mechanism provided
            refreshTokenSubject.next(response.accessToken);
            // it indicate refresh operation has been completed
            isRefreshing = false;

            const newRequest = req.clone({
              setHeaders: {
                Authorization: `Bearer ${response.accessToken}`,
              },
            });

            //next(newRequest) Observable #3 retry the original API request
            return next(newRequest);
          }),
          catchError((refreshError) => {
            isRefreshing = false;
            auth.clearToken();

            refreshTokenSubject.error(refreshError);
            refreshTokenSubject = new BehaviorSubject<string | null>(null);

            return throwError(() => refreshError);
          }),
        );
      }
      return throwError(() => error);
    }),
  );
};
