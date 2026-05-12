import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonList,
  IonText,
  IonFooter,
} from '@ionic/angular/standalone';
import { ChatService } from '../../services/chat/chat.service';
import { IMessage } from '../../shared/models/message.model';

@Component({
  selector: 'app-private-chat',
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
    IonList,
    IonText,
    IonFooter,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ chatPartnerName }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list>
        <ion-item *ngFor="let message of messages">
          <ion-label>
            <h3>{{ message.senderName }}</h3>
            <p>{{ message.message }}</p>
            <small>{{ message.createdAt | date: 'short' }}</small>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
    <ion-footer>
      <ion-toolbar>
        <ion-item>
          <ion-input
            [(ngModel)]="newMessage"
            placeholder="Type a message..."
          ></ion-input>
          <ion-button (click)="sendMessage()">Send</ion-button>
        </ion-item>
      </ion-toolbar>
    </ion-footer>
  `,
})
export class PrivateChatPage implements OnInit {
  private chatService = inject(ChatService);
  private route = inject(ActivatedRoute);

  chatRoomId: string = '';
  messages: IMessage[] = [];
  newMessage = '';
  chatPartnerName = '';

  ngOnInit(): void {
    this.chatRoomId = this.route.snapshot.paramMap.get('id') || '';
    this.loadMessages();
  }

  loadMessages(): void {
    if (!this.chatRoomId) return;
    this.chatService.getChatRoomMessages(this.chatRoomId).subscribe((messages) => {
      this.messages = messages;
    });
  }

  async sendMessage(): Promise<void> {
    if (!this.newMessage.trim() || !this.chatRoomId) return;
    await this.chatService.createChatMessage(this.chatRoomId, '', '', this.newMessage);
    this.newMessage = '';
    this.loadMessages();
  }
}
