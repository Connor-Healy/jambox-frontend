import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonText,
  IonToolbar,
  NavController,
} from '@ionic/angular/standalone';

import { SessionService } from '../../services/session/session.service';

@Component({
  standalone: true,
  imports: [NgIf, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonText],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Login</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%;">
        <h1 style="margin-bottom: 2rem;">Welcome to Jambox</h1>
        <ion-button expand="block" (click)="loginWithGoogle()">
          Sign in with Google
        </ion-button>
        <ion-text color="medium">
          <p style="text-align: center; margin-top: 1rem; max-width: 320px;">
            You'll be redirected to Google to sign in. We'll keep your session
            secure on the server.
          </p>
        </ion-text>
        <ion-text color="danger" *ngIf="errorMessage">
          <p style="text-align: center; margin-top: 1rem;">{{ errorMessage }}</p>
        </ion-text>
      </div>
    </ion-content>
  `,
})
export class LoginPage {
  private readonly session = inject(SessionService);
  private readonly navCtrl = inject(NavController);
  errorMessage = '';

  async ionViewWillEnter(): Promise<void> {
    this.errorMessage = '';
    const user = await this.session.refresh();
    if (user) {
      void this.navCtrl.navigateRoot('/tabs/home', { replaceUrl: true });
    }
  }

  loginWithGoogle(): void {
    this.errorMessage = '';
    try {
      this.session.startGoogleLogin();
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Login failed. Please try again.';
    }
  }
}
