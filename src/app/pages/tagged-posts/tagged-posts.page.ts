import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { heart, heartOutline } from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';

import { FeedPost, PostsService } from '../../services/posts/posts.service';

addIcons({
  heart,
  'heart-outline': heartOutline,
});

@Component({
  selector: 'app-tagged-posts',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonBackButton,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonIcon,
    IonImg,
    IonText,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/tags"></ion-back-button>
        </ion-buttons>
        <ion-title>#{{ tag }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-text *ngIf="loading" color="medium">
        <p>Loading…</p>
      </ion-text>

      <ion-text *ngIf="!loading && posts.length === 0" color="medium">
        <p style="text-align: center;">No posts tagged #{{ tag }} yet.</p>
      </ion-text>

      <ion-card *ngFor="let post of posts">
        <ion-card-header>
          <ion-card-subtitle>
            <a [routerLink]="['/tabs/user', post.userID]">{{ post.userID }}</a>
          </ion-card-subtitle>
          <ion-text color="medium">
            <small>{{ post.createdAt | date: 'short' }}</small>
          </ion-text>
        </ion-card-header>
        <ion-card-content>
          <h2>{{ post.songName }}</h2>
          <p>{{ post.artistName }}</p>
          <p *ngIf="post.caption">{{ post.caption }}</p>
          <ion-img *ngIf="post.albumArt" [src]="post.albumArt"></ion-img>
          <div class="post-actions">
            <ion-button
              fill="clear"
              (click)="toggleLike(post)"
              [color]="post.liked ? 'danger' : 'medium'"
            >
              <ion-icon
                [name]="post.liked ? 'heart' : 'heart-outline'"
                slot="start"
              ></ion-icon>
              {{ post.likeCounter }}
            </ion-button>
            <ion-button fill="clear" [routerLink]="['/tabs/comments', post.id]">
              <ion-text color="medium">Comments ({{ post.commentCounter }})</ion-text>
            </ion-button>
          </div>
        </ion-card-content>
      </ion-card>
    </ion-content>
  `,
  styles: [
    `
      .post-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1rem;
      }
    `,
  ],
})
export class TaggedPostsPage implements OnInit {
  private readonly postsService = inject(PostsService);
  private readonly route = inject(ActivatedRoute);

  tag = '';
  posts: FeedPost[] = [];
  loading = true;

  ngOnInit(): void {
    this.tag = this.route.snapshot.paramMap.get('tag') ?? '';
    void this.loadPosts();
  }

  ionViewWillEnter(): void {
    void this.loadPosts();
  }

  async loadPosts(): Promise<void> {
    if (!this.tag) {
      return;
    }
    this.loading = true;
    try {
      this.posts = await firstValueFrom(this.postsService.listByTag(this.tag));
    } catch (error) {
      console.error('Failed to load tagged posts', error);
      this.posts = [];
    } finally {
      this.loading = false;
    }
  }

  async toggleLike(post: FeedPost): Promise<void> {
    try {
      if (post.liked) {
        await firstValueFrom(this.postsService.unlike(post.id ?? ''));
        post.liked = false;
        post.likeCounter = Math.max(0, post.likeCounter - 1);
      } else {
        await firstValueFrom(this.postsService.like(post.id ?? ''));
        post.liked = true;
        post.likeCounter += 1;
      }
    } catch (error) {
      console.error('Failed to toggle like', error);
    }
  }
}
