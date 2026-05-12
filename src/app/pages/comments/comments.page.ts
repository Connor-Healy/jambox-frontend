import { Component, ElementRef, ViewChild, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  AlertController,
  IonAvatar,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { sendOutline, trashOutline } from 'ionicons/icons';

import { DatabaseService } from '../../services/database/database.service';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { IComment } from '../../shared/models/comment.model';

@Component({
  selector: 'app-comments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonLabel,
    IonList,
    IonText,
    IonAvatar,
    IonIcon,
    IonTextarea,
    IonButton,
    IonFooter,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Comments</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content #content>
      <ion-refresher slot="fixed" (ionRefresh)="onRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div *ngIf="loading && comments.length === 0" class="loading-state">
        <ion-spinner name="dots"></ion-spinner>
      </div>

      <ion-list *ngIf="!loading || comments.length > 0">
        <ion-item-sliding *ngFor="let comment of comments; trackBy: trackById">
          <ion-item lines="none" class="comment-row">
            <ion-avatar
              slot="start"
              [routerLink]="comment.userID ? ['/tabs/user', comment.userID] : null"
            >
              <img [src]="avatarFor(comment)" alt="avatar" />
            </ion-avatar>
            <ion-label>
              <div class="comment-head">
                <strong
                  class="author"
                  [routerLink]="comment.userID ? ['/tabs/user', comment.userID] : null"
                  >{{ comment.postedBy || 'Anonymous' }}</strong
                >
                <ion-text color="medium">
                  <small>{{ formatTime(comment.postedAt) }}</small>
                </ion-text>
              </div>
              <p class="comment-body">{{ comment.content }}</p>
            </ion-label>
          </ion-item>

          <ion-item-options side="end" *ngIf="isMine(comment)">
            <ion-item-option color="danger" (click)="confirmDelete(comment)">
              <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>

        <ion-item lines="none" *ngIf="!loading && comments.length === 0">
          <ion-label color="medium" class="ion-text-center">
            <p>No comments yet. Be the first!</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>

    <ion-footer>
      <ion-toolbar class="composer-toolbar">
        <div class="composer">
          <ion-textarea
            [(ngModel)]="newComment"
            placeholder="Write a comment…"
            autoGrow="true"
            rows="1"
            [maxlength]="500"
            [disabled]="posting"
          ></ion-textarea>
          <ion-button
            shape="round"
            (click)="addComment()"
            [disabled]="!newComment.trim() || posting"
          >
            <ion-spinner *ngIf="posting" name="dots"></ion-spinner>
            <ion-icon *ngIf="!posting" slot="icon-only" name="send-outline"></ion-icon>
          </ion-button>
        </div>
      </ion-toolbar>
    </ion-footer>
  `,
  styles: [
    `
      .loading-state {
        display: flex;
        justify-content: center;
        padding: 2rem;
      }
      .comment-row {
        --padding-start: 12px;
        --inner-padding-end: 12px;
        align-items: flex-start;
      }
      .comment-row ion-avatar {
        width: 36px;
        height: 36px;
        margin-top: 8px;
      }
      .comment-head {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .comment-head .author {
        cursor: pointer;
      }
      .comment-body {
        white-space: pre-wrap;
        word-break: break-word;
        margin-top: 2px;
      }
      .composer-toolbar {
        --padding-top: 6px;
        --padding-bottom: 6px;
      }
      .composer {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        padding: 0 12px;
      }
      .composer ion-textarea {
        --background: var(--ion-color-light);
        --padding-start: 12px;
        --padding-end: 12px;
        --border-radius: 18px;
        flex: 1;
      }
      .composer ion-button {
        --padding-start: 12px;
        --padding-end: 12px;
        height: 40px;
      }
    `,
  ],
})
export class CommentsPage implements OnInit {
  private readonly databaseService = inject(DatabaseService);
  private readonly authService = inject(FirebaseAuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly toastController = inject(ToastController);
  private readonly alertController = inject(AlertController);

  @ViewChild('content') content?: IonContent;

  readonly defaultAvatar = 'https://ionicframework.com/docs/img/demos/avatar.svg';

  postId = '';
  comments: IComment[] = [];
  newComment = '';
  loading = false;
  posting = false;

  constructor() {
    addIcons({ sendOutline, trashOutline });
  }

  ngOnInit(): void {
    this.postId = this.route.snapshot.paramMap.get('postId') || '';
    void this.loadComments();
  }

  async loadComments(): Promise<void> {
    if (!this.postId) {
      return;
    }
    this.loading = true;
    try {
      this.comments = await new Promise<IComment[]>((resolve, reject) => {
        const sub = this.databaseService.getComments(this.postId).subscribe({
          next: (value) => {
            resolve(value);
            sub.unsubscribe();
          },
          error: (err) => {
            reject(err);
            sub.unsubscribe();
          },
        });
      });
    } catch (error) {
      console.error('Failed to load comments', error);
      await this.toast('Could not load comments.', 'danger');
    } finally {
      this.loading = false;
    }
  }

  async onRefresh(event: CustomEvent): Promise<void> {
    await this.loadComments();
    (event.target as HTMLIonRefresherElement).complete();
  }

  async addComment(): Promise<void> {
    const trimmed = this.newComment.trim();
    if (!trimmed || !this.postId || this.posting) {
      return;
    }
    this.posting = true;
    try {
      await this.databaseService.addComment({
        postId: this.postId,
        userID: '',
        postedBy: '',
        content: trimmed,
        likes: 0,
        postedAt: new Date().toISOString(),
      });
      this.newComment = '';
      await this.loadComments();
      setTimeout(() => this.content?.scrollToBottom(300), 50);
    } catch (error) {
      console.error('Failed to post comment', error);
      await this.toast('Could not post comment.', 'danger');
    } finally {
      this.posting = false;
    }
  }

  async confirmDelete(comment: IComment): Promise<void> {
    if (!comment.id || !this.isMine(comment)) {
      return;
    }
    const alert = await this.alertController.create({
      header: 'Delete comment?',
      message: 'This cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.deleteComment(comment);
          },
        },
      ],
    });
    await alert.present();
  }

  private async deleteComment(comment: IComment): Promise<void> {
    try {
      await this.databaseService.removeComment(comment.id!);
      this.comments = this.comments.filter((c) => c.id !== comment.id);
    } catch (error) {
      console.error('Failed to delete comment', error);
      await this.toast('Could not delete comment.', 'danger');
    }
  }

  isMine(comment: IComment): boolean {
    return !!comment.userID && comment.userID === this.authService.getCurrentUserID();
  }

  avatarFor(comment: IComment): string {
    // Backend currently doesn't ship a photoURL per comment; fall back to the
    // shared placeholder. When that field is available we'll wire it through.
    void comment;
    return this.defaultAvatar;
  }

  formatTime(value: string | number | Date): string {
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60_000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay}d`;
    return date.toLocaleDateString();
  }

  trackById(_: number, comment: IComment): string {
    return comment.id ?? `${comment.postedAt}-${comment.postedBy}`;
  }

  private async toast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      color,
      duration: 2500,
      position: 'bottom',
    });
    await toast.present();
  }
}
