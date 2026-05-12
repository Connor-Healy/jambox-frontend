import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { ChatService } from '../../services/chat/chat.service';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { IGroupChatRoom } from '../../shared/models/group-chat.model';
import { IMessage } from '../../shared/models/message.model';

@Component({
  selector: 'app-group-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonButtons,
    IonList,
    IonText,
    IonFooter,
    IonBackButton,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/group-chats"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ groupName || 'Group' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list>
        <ion-item
          *ngFor="let message of messages"
          [class.own-message]="message.senderID === currentUserId"
          lines="none"
        >
          <ion-label>
            <h3>{{ message.senderName || message.senderID }}</h3>
            <p>{{ message.message }}</p>
            <small>{{ message.createdAt | date: 'short' }}</small>
          </ion-label>
        </ion-item>
        <ion-text *ngIf="messages.length === 0" color="medium">
          <p style="text-align: center;">No messages yet. Say hi!</p>
        </ion-text>
      </ion-list>
    </ion-content>
    <ion-footer>
      <ion-toolbar>
        <ion-item lines="none">
          <ion-input
            [(ngModel)]="newMessage"
            placeholder="Type a message…"
            (keyup.enter)="sendMessage()"
          ></ion-input>
          <ion-button slot="end" (click)="sendMessage()" [disabled]="sending">
            Send
          </ion-button>
        </ion-item>
      </ion-toolbar>
    </ion-footer>
  `,
  styles: [
    `
      .own-message {
        --background: var(--ion-color-light);
      }
    `,
  ],
})
export class GroupChatPage implements OnInit {
  private readonly chatService = inject(ChatService);
  private readonly authService = inject(FirebaseAuthService);
  private readonly route = inject(ActivatedRoute);

  chatId = '';
  messages: IMessage[] = [];
  newMessage = '';
  sending = false;
  groupName = '';
  currentUserId = '';

  ngOnInit(): void {
    this.chatId = this.route.snapshot.paramMap.get('id') ?? '';
    this.currentUserId = this.authService.getCurrentUserID() ?? '';
    void this.loadGroupMeta();
    void this.loadMessages();
  }

  ionViewWillEnter(): void {
    void this.loadMessages();
  }

  async loadGroupMeta(): Promise<void> {
    try {
      const groups = await firstValueFrom(this.chatService.getGroupChatRooms(''));
      const group: IGroupChatRoom | undefined = groups.find(
        (g) => g.id === this.chatId,
      );
      this.groupName = group?.name ?? '';
    } catch (error) {
      console.error('Failed to load group meta', error);
    }
  }

  async loadMessages(): Promise<void> {
    if (!this.chatId) {
      return;
    }
    try {
      this.messages = await firstValueFrom(
        this.chatService.getChatRoomMessages(this.chatId),
      );
    } catch (error) {
      console.error('Failed to load messages', error);
      this.messages = [];
    }
  }

  async sendMessage(): Promise<void> {
    const text = this.newMessage.trim();
    if (!text || !this.chatId || this.sending) {
      return;
    }
    this.sending = true;
    try {
      await this.chatService.createChatMessage(this.chatId, '', '', text);
      this.newMessage = '';
      await this.loadMessages();
    } catch (error) {
      console.error('Failed to send message', error);
    } finally {
      this.sending = false;
    }
  }
}
