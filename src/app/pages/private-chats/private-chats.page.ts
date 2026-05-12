import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonButton,
  IonList,
  IonText,
  IonAvatar,
} from '@ionic/angular/standalone';
import { ChatService } from '../../services/chat/chat.service';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { UsersService } from '../../services/users/users.service';
import { IPrivateChatRoom } from '../../shared/models/private-chat.model';

@Component({
  selector: 'app-private-chats',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonLabel,
    IonButton,
    IonList,
    IonText,
    IonAvatar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Messages</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-button expand="block" (click)="startNewChat()">Start New Chat</ion-button>

      <ion-list *ngIf="chats.length > 0">
        <ion-item *ngFor="let chat of chats" [routerLink]="['/tabs/chat', chat.id]">
          <ion-label>
            <h2>{{ getChatPartnerName(chat) }}</h2>
            <p>{{ chat.lastMessage || 'No messages yet' }}</p>
            <small *ngIf="chat.lastMessageTime">
              {{ chat.lastMessageTime | date: 'short' }}
            </small>
          </ion-label>
        </ion-item>
      </ion-list>

      <ion-item *ngIf="chats.length === 0">
        <ion-label>No chats yet. Start one!</ion-label>
      </ion-item>
    </ion-content>
  `,
})
export class PrivateChatsPage implements OnInit {
  private chatService = inject(ChatService);
  private authService = inject(FirebaseAuthService);
  private usersService = inject(UsersService);

  chats: IPrivateChatRoom[] = [];

  ngOnInit(): void {
    this.loadChats();
  }

  loadChats(): void {
    const userId = this.authService.getCurrentUserID();
    if (!userId) return;

    this.chatService.getPrivateChatRooms(userId).subscribe((chats) => {
      this.chats = chats;
    });
  }

  getChatPartnerName(chat: IPrivateChatRoom): string {
    const userId = this.authService.getCurrentUserID();
    const partnerId = chat.members.find((m) => m !== userId);
    return partnerId || 'Unknown User';
  }

  startNewChat(): void {
    // TODO: Implement user search and chat creation modal
  }
}
