import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { ChatService } from '../../services/chat/chat.service';
import { UsersService } from '../../services/users/users.service';
import { IGroupChatRoom } from '../../shared/models/group-chat.model';
import { CreateGroupChatModal } from './create-group-chat.modal';

@Component({
  selector: 'app-group-chats',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonItem,
    IonLabel,
    IonList,
    IonText,
    IonBackButton,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/discover"></ion-back-button>
        </ion-buttons>
        <ion-title>Group Chats</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-button expand="block" (click)="openCreateModal()">New Group</ion-button>

      <ion-list *ngIf="groups.length > 0">
        <ion-item
          *ngFor="let group of groups"
          [routerLink]="['/tabs/group-chat', group.id]"
          button
        >
          <ion-label>
            <h2>{{ group.name }}</h2>
            <p>{{ group.lastMessage || 'No messages yet' }}</p>
            <small *ngIf="group.lastMessageTime">
              {{ group.lastMessageTime | date: 'short' }}
            </small>
          </ion-label>
          <ion-text slot="end" color="medium">
            <small>{{ group.members.length }} members</small>
          </ion-text>
        </ion-item>
      </ion-list>

      <ion-text *ngIf="!loading && groups.length === 0" color="medium">
        <p style="text-align: center;">No group chats yet. Create one!</p>
      </ion-text>
    </ion-content>
  `,
})
export class GroupChatsPage implements OnInit {
  private readonly chatService = inject(ChatService);
  private readonly usersService = inject(UsersService);
  private readonly modalController = inject(ModalController);
  private readonly alertController = inject(AlertController);

  groups: IGroupChatRoom[] = [];
  loading = true;

  ngOnInit(): void {
    void this.loadGroups();
  }

  ionViewWillEnter(): void {
    void this.loadGroups();
  }

  async loadGroups(): Promise<void> {
    this.loading = true;
    try {
      this.groups = await firstValueFrom(this.chatService.getGroupChatRooms(''));
    } catch (error) {
      console.error('Failed to load group chats', error);
      this.groups = [];
    } finally {
      this.loading = false;
    }
  }

  async openCreateModal(): Promise<void> {
    const modal = await this.modalController.create({
      component: CreateGroupChatModal,
    });
    await modal.present();

    const result = await modal.onDidDismiss<{
      created?: boolean;
    }>();
    if (result.data?.created) {
      void this.loadGroups();
    }
  }
}
