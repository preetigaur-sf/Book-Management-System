import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '../../../core/services/auth';
import { LoginRequest } from '../../../core/models/login-request';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  loginForm: FormGroup;

  private auth = inject(Auth);
  private router = inject(Router);

  isSubmitting = false;
  errorMessage = '';

  constructor(private formbuilder: FormBuilder) {
    this.loginForm = this.formbuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const loginRequest: LoginRequest = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password,
    };

    this.auth.login(loginRequest).subscribe({
      next: (response) => {
        this.auth.saveToken(response.accessToken);
        this.auth.saveRefreshToken(response.refreshToken);

        this.auth.getMyPermissions().subscribe({
          next: (userPermissions) => {
            this.isSubmitting = false;

            if (userPermissions.roleId === 1) {
              this.router.navigate(['/admin']);
            } else if (userPermissions.roleId === 2) {
              this.router.navigate(['/dashboard']);
            } else {
              this.auth.clearToken();
              this.errorMessage = 'Invalid user role';
            }
          },
          error: (error) => {
            this.isSubmitting = false;
            this.auth.clearToken();
            this.errorMessage = 'Unable to fetch user permissions';
            console.error(error);
          },
        });
      },

      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error?.message ?? 'Invalid email or password';

        console.error(error);
      },
    });
  }
}
