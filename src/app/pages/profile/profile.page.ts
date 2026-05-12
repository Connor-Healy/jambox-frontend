import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonAvatar,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  createOutline,
  logOutOutline,
  settingsOutline,
} from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';

import { DatabaseService } from '../../services/database/database.service';
import { FirebaseAuthService } from '../../services/firebase-auth/firebase-auth.service';
import { FollowService } from '../../services/follow/follow.service';
import { PostsService, FeedPost } from '../../services/posts/posts.service';
import { UsersService } from '../../services/users/users.service';
import { IPost } from '../../shared/models/post.model';
import { IUser } from '../../shared/models/extended-user.model';

addIcons({
  'settings-outline': settingsOutline,
  'log-out-outline': logOutOutline,
  'create-outline': createOutline,
  'camera-outline': cameraOutline,
});

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonAvatar,
    IonIcon,
    IonImg,
    IonItem,
    IonLabel,
    IonList,
    IonText,
    IonTextarea,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Profile</ion-title>
        <ion-button slot="end" fill="clear" (click)="navigateToSettings()">
          <ion-icon name="settings-outline"></ion-icon>
        </ion-button>
        <ion-button slot="end" fill="clear" (click)="signOut()">
          <ion-icon name="log-out-outline"></ion-icon>
        </ion-button>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="profile-header" *ngIf="user">
        <div class="avatar-wrap">
          <ion-avatar class="profile-avatar">
            <ion-img [src]="user.photoURL || defaultPic"></ion-img>
          </ion-avatar>
          <ion-button
            class="avatar-edit"
            shape="round"
            (click)="pickPhoto()"
            [disabled]="uploadingPhoto"
            aria-label="Change profile photo"
          >
            <ion-spinner *ngIf="uploadingPhoto" name="crescent"></ion-spinner>
            <ion-icon *ngIf="!uploadingPhoto" name="camera-outline"></ion-icon>
          </ion-button>
          <input
            #photoInput
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            (change)="onPhotoSelected($event)"
            hidden
          />
        </div>
        <h2>{{ user.displayName }}</h2>
        <ion-text color="medium">
          <small>{{ user.email }}</small>
        </ion-text>

        <div class="counters">
          <div class="counter">
            <strong>{{ postsCounter }}</strong>
            <span>Posts</span>
          </div>
          <div class="counter">
            <strong>{{ followersCounter }}</strong>
            <span>Followers</span>
          </div>
          <div class="counter">
            <strong>{{ followingCounter }}</strong>
            <span>Following</span>
          </div>
        </div>

        <div class="bio-section">
          <ion-textarea
            *ngIf="editingBio"
            [(ngModel)]="bioDraft"
            placeholder="Write a short bio"
            autoGrow="true"
          ></ion-textarea>
          <ion-text *ngIf="!editingBio">
            <p>{{ user.bio || 'No bio yet.' }}</p>
          </ion-text>
          <ion-button fill="clear" size="small" (click)="toggleBio()">
            <ion-icon name="create-outline" slot="start"></ion-icon>
            {{ editingBio ? 'Save' : 'Edit Bio' }}
          </ion-button>
        </div>
      </div>

      <ion-segment [(ngModel)]="segment" (ionChange)="onSegmentChange()">
        <ion-segment-button value="posts">
          <ion-label>Your Posts</ion-label>
        </ion-segment-button>
        <ion-segment-button value="likes">
          <ion-label>Liked</ion-label>
        </ion-segment-button>
      </ion-segment>

      <ion-list *ngIf="segment === 'posts'">
        <ion-card *ngFor="let post of posts">
          <ion-card-header>
            <ion-card-subtitle>{{ post.songName }} · {{ post.artistName }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <ion-img *ngIf="post.albumArt" [src]="post.albumArt"></ion-img>
            <p *ngIf="post.caption">{{ post.caption }}</p>
          </ion-card-content>
        </ion-card>
        <ion-text *ngIf="posts.length === 0" color="medium">
          <p style="text-align: center;">You haven't posted any songs yet.</p>
        </ion-text>
      </ion-list>

      <ion-list *ngIf="segment === 'likes'">
        <ion-card *ngFor="let post of likedPosts">
          <ion-card-header>
            <ion-card-subtitle>{{ post.songName }} · {{ post.artistName }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <ion-img *ngIf="post.albumArt" [src]="post.albumArt"></ion-img>
            <p *ngIf="post.caption">{{ post.caption }}</p>
          </ion-card-content>
        </ion-card>
        <ion-text *ngIf="!loadingLiked && likedPosts.length === 0" color="medium">
          <p style="text-align: center;">No liked posts yet.</p>
        </ion-text>
      </ion-list>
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

      .avatar-wrap {
        position: relative;
        margin-bottom: 0.5rem;
      }

      .profile-avatar {
        width: 96px;
        height: 96px;
      }

      .avatar-edit {
        position: absolute;
        bottom: -8px;
        right: -8px;
        --padding-start: 8px;
        --padding-end: 8px;
        --padding-top: 8px;
        --padding-bottom: 8px;
        height: 36px;
        width: 36px;
        margin: 0;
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

      .bio-section {
        width: 100%;
        max-width: 480px;
        margin: 0.5rem 0 1rem;
      }
    `,
  ],
})
export class ProfilePage implements OnInit {
  private readonly authService = inject(FirebaseAuthService);
  private readonly databaseService = inject(DatabaseService);
  private readonly followService = inject(FollowService);
  private readonly postsService = inject(PostsService);
  private readonly usersService = inject(UsersService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);

  @ViewChild('photoInput') photoInput?: ElementRef<HTMLInputElement>;

  readonly defaultPic = 'https://ionicframework.com/docs/img/demos/avatar.svg';

  user: IUser | null = null;
  posts: IPost[] = [];
  likedPosts: FeedPost[] = [];
  loadingLiked = false;
  postsCounter = 0;
  followersCounter = 0;
  followingCounter = 0;
  segment: 'posts' | 'likes' = 'posts';
  editingBio = false;
  bioDraft = '';
  uploadingPhoto = false;

  ngOnInit(): void {
    void this.loadProfile();
  }

  ionViewWillEnter(): void {
    void this.loadProfile();
  }

  onSegmentChange(): void {
    if (this.segment === 'likes') {
      void this.loadLikedPosts();
    }
  }

  private async loadLikedPosts(): Promise<void> {
    if (this.loadingLiked) {
      return;
    }
    this.loadingLiked = true;
    try {
      this.likedPosts = await firstValueFrom(this.postsService.listLiked());
    } catch (error) {
      console.error('Failed to load liked posts', error);
      this.likedPosts = [];
    } finally {
      this.loadingLiked = false;
    }
  }

  navigateToSettings(): void {
    void this.router.navigate(['/tabs/settings']);
  }

  async signOut(): Promise<void> {
    await this.authService.doLogout();
  }

  pickPhoto(): void {
    if (this.uploadingPhoto) {
      return;
    }
    this.photoInput?.nativeElement.click();
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !this.user) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      void this.showToast('Photo is larger than 5 MB.', 'danger');
      return;
    }
    this.uploadingPhoto = true;
    try {
      const result = await firstValueFrom(
        this.usersService.uploadProfilePhoto(file),
      );
      this.user = { ...this.user, photoURL: result.photoUrl };
      void this.showToast('Profile photo updated.', 'success');
    } catch (error) {
      console.error('Profile photo upload failed', error);
      void this.showToast('Could not upload photo. Try again.', 'danger');
    } finally {
      this.uploadingPhoto = false;
    }
  }

  private async showToast(
    message: string,
    color: 'success' | 'danger' | 'medium' = 'medium',
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      color,
      duration: 2500,
      position: 'bottom',
    });
    await toast.present();
  }

  toggleBio(): void {
    if (!this.user) {
      return;
    }
    if (this.editingBio) {
      this.usersService.updateBio(this.user.uid, this.bioDraft).subscribe(() => {
        if (this.user) {
          this.user = { ...this.user, bio: this.bioDraft };
        }
        this.editingBio = false;
      });
      return;
    }
    this.bioDraft = this.user.bio ?? '';
    this.editingBio = true;
  }

  private async loadProfile(): Promise<void> {
    this.usersService.getCurrentProfile().subscribe((user) => {
      if (user) {
        this.user = user;
        this.followersCounter = user.followers?.length ?? 0;
        this.followingCounter = user.following?.length ?? 0;
      }
    });

    this.databaseService.getLoggedInUserPosts().subscribe((posts) => {
      this.posts = posts;
      this.postsCounter = posts.length;
    });
  }
}
