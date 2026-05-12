import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonText,
} from '@ionic/angular/standalone';

import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';

@Component({
  standalone: true,
  imports: [NgIf, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonText],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Sign Up</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%;">
        <h1 style="margin-bottom: 2rem;">Join Jambox</h1>
        <p style="text-align: center; margin-bottom: 2rem;">Create an account using your Google account.</p>
        <ion-button expand="block" (click)="signUpWithGoogle()">
          Sign up with Google
        </ion-button>
        <ion-button expand="block" fill="outline" (click)="navigateToLogin()">Already have an account? Login</ion-button>
        <ion-text color="danger" *ngIf="errorMessage">
          <p style="text-align: center; margin-top: 1rem;">{{ errorMessage }}</p>
        </ion-text>
      </div>
    </ion-content>
  `,
})
export class SignUpPage {
  private readonly authService = inject(FirebaseAuthService);
  private readonly router = inject(Router);
  errorMessage = '';

  async signUpWithGoogle(): Promise<void> {
    this.errorMessage = '';
    try {
      await this.authService.loginWithGoogle();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Sign up failed. Please try again.';
    }
  }

  navigateToLogin(): void {
    void this.router.navigate(['/login']);
  }
}
