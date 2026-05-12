import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSearchbar,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { ChatService } from '../../services/chat/chat.service';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { UsersService } from '../../services/users/users.service';
import { IUser } from '../../shared/models/extended-user.model';

interface SelectedMember {
  uid: string;
  displayName: string;
}

@Component({
  selector: 'app-create-group-chat-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSearchbar,
    IonText,
    IonChip,
    IonNote,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>New Group</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()">Cancel</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-item>
        <ion-label position="stacked">Group name</ion-label>
        <ion-input [(ngModel)]="name" placeholder="e.g. Indie Rock Crew"></ion-input>
      </ion-item>

      <ion-text>
        <h3>Members</h3>
      </ion-text>

      <div *ngIf="selected.length > 0" class="chips">
        <ion-chip *ngFor="let member of selected" (click)="removeMember(member)">
          <ion-label>{{ member.displayName }}</ion-label>
          <ion-note>×</ion-note>
        </ion-chip>
      </div>

      <ion-searchbar
        [(ngModel)]="searchTerm"
        (ionInput)="onSearch()"
        placeholder="Search users to add"
        debounce="300"
      ></ion-searchbar>

      <ion-list *ngIf="searchResults.length > 0">
        <ion-item
          *ngFor="let user of searchResults"
          button
          (click)="addMember(user)"
        >
          <ion-label>
            <h3>{{ user.displayName }}</h3>
          </ion-label>
        </ion-item>
      </ion-list>

      <ion-text *ngIf="errorMessage" color="danger">
        <p>{{ errorMessage }}</p>
      </ion-text>

      <ion-button
        expand="block"
        (click)="create()"
        [disabled]="creating || !canCreate()"
      >
        {{ creating ? 'Creating…' : 'Create Group' }}
      </ion-button>
    </ion-content>
  `,
  styles: [
    `
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        margin: 0.5rem 0;
      }
    `,
  ],
})
export class CreateGroupChatModal {
  private readonly modalController = inject(ModalController);
  private readonly chatService = inject(ChatService);
  private readonly usersService = inject(UsersService);
  private readonly authService = inject(FirebaseAuthService);

  name = '';
  searchTerm = '';
  searchResults: IUser[] = [];
  selected: SelectedMember[] = [];
  creating = false;
  errorMessage = '';

  canCreate(): boolean {
    return this.name.trim().length > 0 && this.selected.length > 0;
  }

  async onSearch(): Promise<void> {
    const term = this.searchTerm.trim();
    if (!term) {
      this.searchResults = [];
      return;
    }
    try {
      const users = await firstValueFrom(this.usersService.getUsersByQuery(term));
      const currentUid = this.authService.getCurrentUserID();
      this.searchResults = users.filter(
        (u) =>
          u.uid !== currentUid && !this.selected.some((s) => s.uid === u.uid),
      );
    } catch (error) {
      console.error('User search failed', error);
      this.searchResults = [];
    }
  }

  addMember(user: IUser): void {
    this.selected = [
      ...this.selected,
      { uid: user.uid, displayName: user.displayName },
    ];
    this.searchResults = this.searchResults.filter((u) => u.uid !== user.uid);
    this.searchTerm = '';
  }

  removeMember(member: SelectedMember): void {
    this.selected = this.selected.filter((m) => m.uid !== member.uid);
  }

  async create(): Promise<void> {
    if (!this.canCreate() || this.creating) {
      return;
    }
    this.creating = true;
    this.errorMessage = '';
    try {
      const memberIds = this.selected.map((m) => m.uid);
      await this.chatService.createGroupChatRoom(
        this.name.trim(),
        memberIds,
        '',
      );
      await this.modalController.dismiss({ created: true });
    } catch (error) {
      console.error('Failed to create group chat', error);
      this.errorMessage = 'Could not create group. Please try again.';
    } finally {
      this.creating = false;
    }
  }

  async dismiss(): Promise<void> {
    await this.modalController.dismiss();
  }
}
