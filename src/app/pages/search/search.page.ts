import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonItem,
  IonLabel,
  IonButton,
  IonList,
  IonText,
} from '@ionic/angular/standalone';
import { UsersService } from '../../services/users/users.service';
import { DatabaseService } from '../../services/database/database.service';
import { IUser } from '../../shared/models/extended-user.model';
import { IPost } from '../../shared/models/post.model';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonItem,
    IonLabel,
    IonButton,
    IonList,
    IonText,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Search</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-searchbar
        [(ngModel)]="searchQuery"
        (ionChange)="search()"
        placeholder="Search users or songs..."
      ></ion-searchbar>

      <div *ngIf="searchQuery">
        <h2>Users</h2>
        <ion-list *ngIf="foundUsers.length > 0">
          <ion-item *ngFor="let user of foundUsers" [routerLink]="['/tabs/profile', user.uid]">
            <ion-label>
              <h3>{{ user.displayName }}</h3>
              <p>{{ user.email }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
        <ion-text *ngIf="foundUsers.length === 0" color="medium">
          <p>No users found</p>
        </ion-text>

        <h2>Posts</h2>
        <ion-list *ngIf="foundPosts.length > 0">
          <ion-item *ngFor="let post of foundPosts">
            <ion-label>
              <h3>{{ post.songName }} - {{ post.artistName }}</h3>
              <p>{{ post.caption }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
        <ion-text *ngIf="foundPosts.length === 0" color="medium">
          <p>No posts found</p>
        </ion-text>
      </div>
    </ion-content>
  `,
})
export class SearchPage implements OnInit {
  private usersService = inject(UsersService);
  private databaseService = inject(DatabaseService);

  searchQuery = '';
  foundUsers: IUser[] = [];
  foundPosts: IPost[] = [];

  ngOnInit(): void {}

  async search(): Promise<void> {
    if (!this.searchQuery.trim()) {
      this.foundUsers = [];
      this.foundPosts = [];
      return;
    }

    // Search users
    this.usersService.getUsersByQuery(this.searchQuery).subscribe((users) => {
      this.foundUsers = users;
    });

    // Search posts by song name or artist
    this.databaseService.getAllPosts().subscribe((posts) => {
      this.foundPosts = posts.filter((post) =>
        post.songName.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        post.artistName.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    });
  }
}
