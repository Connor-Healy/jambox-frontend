import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonButton,
  IonText,
  ModalController,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { PostsService } from '../../services/posts/posts.service';

@Component({
  selector: 'app-create-post',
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
    IonTextarea,
    IonButton,
    IonText,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Create Post</ion-title>
        <ion-button slot="end" (click)="dismiss()">Close</ion-button>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-item>
        <ion-label position="stacked">Song Name</ion-label>
        <ion-input [(ngModel)]="songName" placeholder="Enter song name"></ion-input>
      </ion-item>

      <ion-item>
        <ion-label position="stacked">Artist Name</ion-label>
        <ion-input [(ngModel)]="artistName" placeholder="Enter artist name"></ion-input>
      </ion-item>

      <ion-item>
        <ion-label position="stacked">Album Art URL</ion-label>
        <ion-input [(ngModel)]="albumArt" placeholder="Enter album art URL"></ion-input>
      </ion-item>

      <ion-item>
        <ion-label position="stacked">Caption</ion-label>
        <ion-textarea [(ngModel)]="caption" placeholder="Write a caption..."></ion-textarea>
      </ion-item>

      <ion-item>
        <ion-label position="stacked">Tags (comma separated)</ion-label>
        <ion-input [(ngModel)]="tagsInput" placeholder="e.g., hip-hop,rap,favorite"></ion-input>
      </ion-item>

      <ion-button expand="block" [disabled]="submitting" (click)="createPost()">
        {{ submitting ? 'Creating...' : 'Create Post' }}
      </ion-button>

      <ion-text *ngIf="errorMessage" color="danger">
        <p style="text-align: center; margin-top: 1rem;">{{ errorMessage }}</p>
      </ion-text>
    </ion-content>
  `,
})
export class CreatePostPage {
  private modalController = inject(ModalController);
  private postsService = inject(PostsService);

  songName = '';
  artistName = '';
  albumArt = '';
  caption = '';
  tagsInput = '';
  submitting = false;
  errorMessage = '';

  dismiss(): void {
    void this.modalController.dismiss();
  }

  async createPost(): Promise<void> {
    if (!this.songName || !this.artistName) {
      this.errorMessage = 'Please fill in song name and artist name.';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const tags = this.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    try {
      await firstValueFrom(
        this.postsService.create({
          songId: '',
          artistName: this.artistName,
          songName: this.songName,
          albumArt: this.albumArt,
          caption: this.caption,
          externalUri: '',
          previewUrl: '',
          postType: 'song',
          tags,
        })
      );
      void this.modalController.dismiss({ created: true });
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Failed to create post.';
    } finally {
      this.submitting = false;
    }
  }
}
