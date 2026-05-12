import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { FeedbackService } from '../../services/feedback/feedback.service';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import {
  NotificationPreferences,
  NotificationsService,
} from '../../services/notifications/notifications.service';
import { UsersService } from '../../services/users/users.service';
import { IUser } from '../../shared/models/extended-user.model';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonBackButton,
    IonButton,
    IonButtons,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonNote,
    IonText,
    IonTextarea,
    IonToggle,
    IonSpinner,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/profile"></ion-back-button>
        </ion-buttons>
        <ion-title>Settings</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list *ngIf="user">
        <ion-item>
          <ion-label>
            <h3>Display Name</h3>
            <p>{{ user.displayName }}</p>
          </ion-label>
        </ion-item>
        <ion-item>
          <ion-label>
            <h3>Email</h3>
            <p>{{ user.email }}</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <ion-list>
        <ion-list-header>
          <ion-label>Notifications</ion-label>
          <ion-spinner
            *ngIf="prefsLoading || prefsSaving"
            name="dots"
            slot="end"
          ></ion-spinner>
        </ion-list-header>
        <ion-note class="ion-margin-start" color="medium">
          Choose which push and in-app alerts you'd like to receive.
        </ion-note>
        <ion-item>
          <ion-toggle
            [(ngModel)]="prefs.likes"
            (ionChange)="savePrefs()"
            [disabled]="prefsLoading"
          >
            <ion-label>Likes on your posts</ion-label>
          </ion-toggle>
        </ion-item>
        <ion-item>
          <ion-toggle
            [(ngModel)]="prefs.comments"
            (ionChange)="savePrefs()"
            [disabled]="prefsLoading"
          >
            <ion-label>Comments on your posts</ion-label>
          </ion-toggle>
        </ion-item>
        <ion-item>
          <ion-toggle
            [(ngModel)]="prefs.follows"
            (ionChange)="savePrefs()"
            [disabled]="prefsLoading"
          >
            <ion-label>New followers</ion-label>
          </ion-toggle>
        </ion-item>
        <ion-item>
          <ion-toggle
            [(ngModel)]="prefs.messages"
            (ionChange)="savePrefs()"
            [disabled]="prefsLoading"
          >
            <ion-label>Direct &amp; group messages</ion-label>
          </ion-toggle>
        </ion-item>
      </ion-list>

      <ion-list>
        <ion-list-header>
          <ion-label>Feedback</ion-label>
        </ion-list-header>
        <ion-item>
          <ion-label position="stacked">Send Feedback</ion-label>
          <ion-textarea
            [(ngModel)]="feedback"
            placeholder="Tell us what's working or broken"
            autoGrow="true"
          ></ion-textarea>
        </ion-item>
        <ion-button expand="block" (click)="submitFeedback()">Submit Feedback</ion-button>
      </ion-list>

      <div class="actions">
        <ion-button expand="block" color="medium" (click)="exit()">Back to Profile</ion-button>
        <ion-button expand="block" color="danger" (click)="logout()">Log Out</ion-button>
      </div>

      <ion-text color="medium" class="version">
        <small>Jambox 2.0</small>
      </ion-text>
    </ion-content>
  `,
  styles: [
    `
      .actions {
        margin-top: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .version {
        display: block;
        text-align: center;
        margin-top: 2rem;
      }
    `,
  ],
})
export class SettingsPage implements OnInit {
  private readonly authService = inject(FirebaseAuthService);
  private readonly usersService = inject(UsersService);
  private readonly feedbackService = inject(FeedbackService);
  private readonly notificationsService = inject(NotificationsService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);

  user: IUser | null = null;
  feedback = '';
  prefs: NotificationPreferences = {
    likes: true,
    comments: true,
    follows: true,
    messages: true,
  };
  prefsLoading = true;
  prefsSaving = false;
  private prefsSaveTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.usersService.getCurrentProfile().subscribe((user) => {
      this.user = user;
    });
    void this.loadPrefs();
  }

  private async loadPrefs(): Promise<void> {
    this.prefsLoading = true;
    try {
      this.prefs = await firstValueFrom(this.notificationsService.getPreferences());
    } catch (error) {
      console.error('Failed to load notification preferences', error);
    } finally {
      this.prefsLoading = false;
    }
  }

  savePrefs(): void {
    if (this.prefsLoading) {
      return;
    }
    if (this.prefsSaveTimer) {
      clearTimeout(this.prefsSaveTimer);
    }
    this.prefsSaveTimer = setTimeout(() => {
      this.prefsSaveTimer = null;
      void this.persistPrefs();
    }, 250);
  }

  private async persistPrefs(): Promise<void> {
    this.prefsSaving = true;
    try {
      this.prefs = await firstValueFrom(
        this.notificationsService.updatePreferences(this.prefs),
      );
    } catch (error) {
      console.error('Failed to save notification preferences', error);
      await this.presentToast('Could not save preferences.');
    } finally {
      this.prefsSaving = false;
    }
  }

  exit(): void {
    void this.router.navigate(['/tabs/profile']);
  }

  async logout(): Promise<void> {
    await this.authService.doLogout();
  }

  submitFeedback(): void {
    if (!this.feedback.trim()) {
      return;
    }
    const userId = this.authService.getCurrentUserID();
    this.feedbackService.submit(this.feedback, userId).subscribe({
      next: async () => {
        await this.presentToast('Thanks for the feedback!');
        this.feedback = '';
      },
      error: async () => {
        await this.presentToast('Could not send feedback. Try again later.');
      },
    });
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
    });
    await toast.present();
  }
}
