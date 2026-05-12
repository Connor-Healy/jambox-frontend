import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonImg,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, heart, heartOutline, logOutOutline, search } from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';

import { CreatePostPage } from '../create-post/create-post.page';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { FeedPost, PostsService } from '../../services/posts/posts.service';

addIcons({
  add,
  heart,
  'heart-outline': heartOutline,
  search,
  'log-out-outline': logOutOutline,
});

@Component({
  selector: 'app-home',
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
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonCardSubtitle,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonImg,
    IonText,
    IonFab,
    IonFabButton,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonSpinner,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Jambox</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" (click)="openCreatePost()" aria-label="Create post">
            <ion-icon name="add" slot="icon-only"></ion-icon>
          </ion-button>
          <ion-button fill="clear" (click)="openSearch()" aria-label="Search">
            <ion-icon name="search" slot="icon-only"></ion-icon>
          </ion-button>
          <ion-button fill="clear" (click)="logout()" aria-label="Sign out">
            <ion-icon name="log-out-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" (ionRefresh)="onRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="posts-container">
        <div *ngIf="loading && posts.length === 0" class="loading-state">
          <ion-spinner name="dots"></ion-spinner>
        </div>

        <ion-card *ngFor="let post of posts; trackBy: trackPost">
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
            <p *ngIf="post.caption" class="caption">{{ post.caption }}</p>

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

        <div *ngIf="!loading && posts.length === 0" class="empty-state">
          <ion-text color="medium">
            <p>No posts yet. Share the first song.</p>
          </ion-text>
          <ion-button (click)="openCreatePost()">
            <ion-icon name="add" slot="start"></ion-icon>
            Create a post
          </ion-button>
        </div>

        <ion-text *ngIf="errorMessage" color="danger">
          <p style="text-align: center;">{{ errorMessage }}</p>
        </ion-text>
      </div>

      <ion-infinite-scroll
        [disabled]="!hasMore || loading"
        (ionInfinite)="loadMore($event)"
      >
        <ion-infinite-scroll-content
          loadingSpinner="dots"
          loadingText="Loading more posts…"
        ></ion-infinite-scroll-content>
      </ion-infinite-scroll>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed" class="home-fab">
        <ion-fab-button (click)="openCreatePost()">
          <ion-icon name="add"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [
    `
      .posts-container {
        margin-top: 1rem;
        padding-bottom: 6rem;
      }
      .post-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1rem;
      }
      .caption {
        margin-top: 1rem;
      }
      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        margin-top: 3rem;
      }
      .home-fab {
        margin-bottom: env(safe-area-inset-bottom, 16px);
      }
      .loading-state {
        display: flex;
        justify-content: center;
        padding: 2rem;
      }
    `,
  ],
})
export class HomePage implements OnInit {
  private readonly postsService = inject(PostsService);
  private readonly authService = inject(FirebaseAuthService);
  private readonly router = inject(Router);
  private readonly modalController = inject(ModalController);

  private static readonly PAGE_SIZE = 20;

  posts: FeedPost[] = [];
  loading = true;
  errorMessage = '';
  hasMore = true;
  private initialLoadDone = false;

  ngOnInit(): void {
    void this.loadPosts();
  }

  ionViewWillEnter(): void {
    if (this.initialLoadDone) {
      void this.refreshLatest();
    }
  }

  async loadPosts(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    try {
      const page = await firstValueFrom(this.postsService.list(HomePage.PAGE_SIZE));
      this.posts = page;
      this.hasMore = page.length === HomePage.PAGE_SIZE;
      this.initialLoadDone = true;
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Could not load posts.';
      this.posts = [];
      this.hasMore = false;
    } finally {
      this.loading = false;
    }
  }

  /**
   * Fetch the newest page and merge anything we haven't seen yet, so coming
   * back to this tab doesn't blow away the user's scroll position.
   */
  private async refreshLatest(): Promise<void> {
    try {
      const fresh = await firstValueFrom(this.postsService.list(HomePage.PAGE_SIZE));
      if (fresh.length === 0) {
        return;
      }
      const known = new Set(this.posts.map((p) => p.id));
      const newcomers = fresh.filter((p) => p.id && !known.has(p.id));
      if (newcomers.length === 0) {
        return;
      }
      this.posts = [...newcomers, ...this.posts];
    } catch {
      // Best-effort top-up; ignore failures.
    }
  }

  async onRefresh(event: CustomEvent): Promise<void> {
    try {
      const page = await firstValueFrom(this.postsService.list(HomePage.PAGE_SIZE));
      this.posts = page;
      this.hasMore = page.length === HomePage.PAGE_SIZE;
      this.errorMessage = '';
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Could not refresh posts.';
    } finally {
      (event.target as HTMLIonRefresherElement).complete();
    }
  }

  async loadMore(event: CustomEvent): Promise<void> {
    const target = event.target as HTMLIonInfiniteScrollElement;
    if (!this.hasMore || this.posts.length === 0) {
      await target.complete();
      return;
    }
    try {
      const oldest = this.posts[this.posts.length - 1];
      const cursor = oldest.createdAt instanceof Date
        ? oldest.createdAt.getTime()
        : Number(oldest.createdAt) || undefined;
      const more = await firstValueFrom(
        this.postsService.list(HomePage.PAGE_SIZE, cursor),
      );
      const known = new Set(this.posts.map((p) => p.id));
      const newcomers = more.filter((p) => p.id && !known.has(p.id));
      this.posts = [...this.posts, ...newcomers];
      this.hasMore = more.length === HomePage.PAGE_SIZE;
    } catch (error) {
      console.error('Failed to load more posts', error);
      this.hasMore = false;
    } finally {
      await target.complete();
    }
  }

  trackPost(_: number, post: FeedPost): string {
    return post.id ?? `${post.songId}-${post.createdAt}`;
  }

  async toggleLike(post: FeedPost): Promise<void> {
    if (!post.id) {
      return;
    }
    const previousLiked = post.liked;
    const previousCount = post.likeCounter;
    post.liked = !previousLiked;
    post.likeCounter = previousLiked
      ? Math.max(0, previousCount - 1)
      : previousCount + 1;

    try {
      if (previousLiked) {
        await firstValueFrom(this.postsService.unlike(post.id));
      } else {
        await firstValueFrom(this.postsService.like(post.id));
      }
    } catch {
      post.liked = previousLiked;
      post.likeCounter = previousCount;
    }
  }

  async openCreatePost(): Promise<void> {
    const modal = await this.modalController.create({
      component: CreatePostPage,
    });
    await modal.present();
    const dismissResult = await modal.onDidDismiss();
    if (dismissResult.data?.created) {
      void this.loadPosts();
    }
  }

  openSearch(): void {
    void this.router.navigate(['/tabs/search']);
  }

  async logout(): Promise<void> {
    await this.authService.doLogout();
  }
}
