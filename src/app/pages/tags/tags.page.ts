import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

const SUGGESTED_TAGS = [
  'rock',
  'pop',
  'indie',
  'jazz',
  'rap',
  'electronic',
  'classical',
  'country',
  'rnb',
  'metal',
];

@Component({
  selector: 'app-tags',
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
    IonItem,
    IonLabel,
    IonList,
    IonSearchbar,
    IonText,
    IonChip,
    IonBackButton,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/discover"></ion-back-button>
        </ion-buttons>
        <ion-title>Tags</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-searchbar
        [(ngModel)]="query"
        placeholder="Search a tag…"
        (keyup.enter)="goToTag(query)"
      ></ion-searchbar>

      <ion-button expand="block" (click)="goToTag(query)" [disabled]="!query.trim()">
        View posts for "{{ query.trim() || '...' }}"
      </ion-button>

      <ion-text>
        <h3>Popular tags</h3>
      </ion-text>
      <div class="chips">
        <ion-chip
          *ngFor="let tag of suggestedTags"
          (click)="goToTag(tag)"
          color="primary"
        >
          <ion-label>#{{ tag }}</ion-label>
        </ion-chip>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
    `,
  ],
})
export class TagsPage {
  private readonly router = inject(Router);

  query = '';
  readonly suggestedTags = SUGGESTED_TAGS;

  goToTag(tag: string): void {
    const cleaned = tag.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned) {
      return;
    }
    void this.router.navigate(['/tabs/tag', cleaned]);
  }
}
