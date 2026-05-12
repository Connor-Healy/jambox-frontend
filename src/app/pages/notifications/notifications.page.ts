import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { NotificationsService } from '../../services/notifications/notifications.service';
import { INotification } from '../../shared/models/notification.model';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonBadge,
    IonButton,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonText,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Notifications</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-segment [value]="filter" (ionChange)="setFilter($any($event.detail.value))">
        <ion-segment-button value="unread">
          <ion-label>Unread</ion-label>
          <ion-badge *ngIf="unread.length > 0" color="primary">{{ unread.length }}</ion-badge>
        </ion-segment-button>
        <ion-segment-button value="read">
          <ion-label>Read</ion-label>
        </ion-segment-button>
      </ion-segment>

      <ion-list *ngIf="visible.length > 0">
        <ion-item-sliding *ngFor="let notification of visible">
          <ion-item>
            <ion-label>
              <h3>{{ notification.body }}</h3>
              <ion-text color="medium">
                <small>{{ notification.type }}</small>
              </ion-text>
            </ion-label>
          </ion-item>
          <ion-item-options *ngIf="filter === 'unread'">
            <ion-item-option color="success" (click)="markRead(notification)">Mark Read</ion-item-option>
            <ion-item-option color="danger" (click)="remove(notification)">Delete</ion-item-option>
          </ion-item-options>
          <ion-item-options *ngIf="filter === 'read'">
            <ion-item-option color="danger" (click)="remove(notification)">Delete</ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>

      <ion-text *ngIf="visible.length === 0" color="medium">
        <p style="text-align: center;">No notifications.</p>
      </ion-text>

      <ion-button expand="block" fill="clear" (click)="reload()">Refresh</ion-button>
    </ion-content>
  `,
})
export class NotificationsPage implements OnInit {
  private readonly authService = inject(FirebaseAuthService);
  private readonly notificationsService = inject(NotificationsService);

  filter: 'unread' | 'read' = 'unread';
  unread: INotification[] = [];
  read: INotification[] = [];

  get visible(): INotification[] {
    return this.filter === 'unread' ? this.unread : this.read;
  }

  ngOnInit(): void {
    this.reload();
  }

  ionViewWillEnter(): void {
    this.reload();
  }

  setFilter(filter: 'unread' | 'read'): void {
    this.filter = filter;
  }

  reload(): void {
    const userId = this.authService.getCurrentUserID();
    if (!userId) {
      return;
    }
    this.notificationsService.getUnreadNotifications(userId).subscribe((items) => {
      this.unread = items;
    });
    this.notificationsService.getReadNotifications(userId).subscribe((items) => {
      this.read = items;
    });
  }

  markRead(notification: INotification): void {
    if (!notification.id) {
      return;
    }
    this.notificationsService.markAsRead(notification.id).subscribe(() => this.reload());
  }

  remove(notification: INotification): void {
    if (!notification.id) {
      return;
    }
    this.notificationsService.deleteNotification(notification.id).subscribe(() => this.reload());
  }
}
