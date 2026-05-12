import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  IonAvatar,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonContent,
  IonHeader,
  IonImg,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { FollowService } from '../../services/follow/follow.service';
import { PostsService } from '../../services/posts/posts.service';
import { UsersService } from '../../services/users/users.service';
import { FeedPost } from '../../services/posts/posts.service';
import { IUser } from '../../shared/models/extended-user.model';

@Component({
  selector: 'app-user-profile',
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
    IonAvatar,
    IonImg,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonText,
    IonBackButton,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/home"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ user?.displayName || 'Profile' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ng-container *ngIf="user; else loadingTpl">
        <div class="profile-header">
          <ion-avatar class="profile-avatar">
            <ion-img [src]="user.photoURL || defaultPic"></ion-img>
          </ion-avatar>
          <h2>{{ user.displayName }}</h2>
          <p class="bio" *ngIf="user.bio">{{ user.bio }}</p>

          <div class="counters">
            <div class="counter">
              <strong>{{ posts.length }}</strong>
              <span>Posts</span>
            </div>
            <div class="counter">
              <strong>{{ user.followers?.length || 0 }}</strong>
              <span>Followers</span>
            </div>
            <div class="counter">
              <strong>{{ user.following?.length || 0 }}</strong>
              <span>Following</span>
            </div>
          </div>

          <ion-button
            *ngIf="!isSelf"
            [color]="following ? 'medium' : 'primary'"
            (click)="toggleFollow()"
            [disabled]="followBusy"
          >
            {{ following ? 'Following' : 'Follow' }}
          </ion-button>
        </div>

        <ion-list>
          <ion-card *ngFor="let post of posts">
            <ion-card-header>
              <ion-card-subtitle>{{ post.songName }} · {{ post.artistName }}</ion-card-subtitle>
              <ion-text color="medium">
                <small>{{ post.createdAt | date: 'short' }}</small>
              </ion-text>
            </ion-card-header>
            <ion-card-content>
              <ion-img *ngIf="post.albumArt" [src]="post.albumArt"></ion-img>
              <p *ngIf="post.caption">{{ post.caption }}</p>
              <ion-button fill="clear" [routerLink]="['/tabs/comments', post.id]">
                Comments ({{ post.commentCounter }})
              </ion-button>
            </ion-card-content>
          </ion-card>

          <ion-text *ngIf="posts.length === 0" color="medium">
            <p style="text-align: center;">No posts yet.</p>
          </ion-text>
        </ion-list>
      </ng-container>

      <ng-template #loadingTpl>
        <ion-text color="medium">
          <p>Loading profile…</p>
        </ion-text>
      </ng-template>
    </ion-content>
  `,
  styles: [
    `
      .profile-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        margin-bottom: 1rem;
      }
      .profile-avatar {
        width: 96px;
        height: 96px;
        margin-bottom: 0.5rem;
      }
      .bio {
        margin: 0.25rem 0 0.75rem;
        color: var(--ion-color-medium);
      }
      .counters {
        display: flex;
        gap: 1.5rem;
        margin: 1rem 0;
      }
      .counter {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .counter strong {
        font-size: 1.1rem;
      }
      .counter span {
        font-size: 0.8rem;
        color: var(--ion-color-medium);
      }
    `,
  ],
})
export class UserProfilePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly postsService = inject(PostsService);
  private readonly followService = inject(FollowService);
  private readonly authService = inject(FirebaseAuthService);
  private readonly toastController = inject(ToastController);

  readonly defaultPic = 'https://ionicframework.com/docs/img/demos/avatar.svg';

  userId = '';
  user: IUser | null = null;
  posts: FeedPost[] = [];
  following = false;
  followBusy = false;

  get isSelf(): boolean {
    return this.authService.getCurrentUserID() === this.userId;
  }

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('userId') ?? '';
    if (!this.userId) {
      void this.router.navigate(['/tabs/home']);
      return;
    }
    void this.load();
  }

  async load(): Promise<void> {
    try {
      const [user, posts] = await Promise.all([
        firstValueFrom(this.usersService.getUserByID(this.userId)),
        firstValueFrom(this.postsService.listByUser(this.userId)),
      ]);
      this.user = user;
      this.posts = posts;
      if (!this.isSelf) {
        this.following = await this.followService.isFollowing(this.userId);
      }
    } catch (error) {
      console.error('Failed to load user profile', error);
      const toast = await this.toastController.create({
        message: 'Could not load profile.',
        color: 'danger',
        duration: 2500,
      });
      await toast.present();
    }
  }

  async toggleFollow(): Promise<void> {
    if (this.isSelf || this.followBusy || !this.user) {
      return;
    }
    this.followBusy = true;
    try {
      if (this.following) {
        await this.followService.unfollowUser(this.userId);
        this.following = false;
        if (this.user.followers) {
          const me = this.authService.getCurrentUserID();
          this.user.followers = this.user.followers.filter((id) => id !== me);
        }
      } else {
        await this.followService.followUser(this.userId);
        this.following = true;
        const me = this.authService.getCurrentUserID();
        if (me) {
          this.user.followers = [...(this.user.followers ?? []), me];
        }
      }
    } catch (error) {
      console.error('Follow toggle failed', error);
    } finally {
      this.followBusy = false;
    }
  }
}
