import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chatbubblesOutline,
  peopleOutline,
  pricetagOutline,
} from 'ionicons/icons';

addIcons({
  'chatbubbles-outline': chatbubblesOutline,
  'people-outline': peopleOutline,
  'pricetag-outline': pricetagOutline,
});

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonItem,
    IonIcon,
    IonLabel,
    IonList,
    IonText,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Discover</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-text>
        <h2>Find your jam</h2>
        <p>Explore by tag, hop into group chats, or browse popular threads.</p>
      </ion-text>

      <ion-list>
        <ion-item button (click)="openTags()">
          <ion-icon name="pricetag-outline" slot="start"></ion-icon>
          <ion-label>
            <h2>Browse by Tag</h2>
            <p>See posts tagged with your favorite genres</p>
          </ion-label>
        </ion-item>
        <ion-item button (click)="openGroupChats()">
          <ion-icon name="people-outline" slot="start"></ion-icon>
          <ion-label>
            <h2>Group Chats</h2>
            <p>Join or create group conversations</p>
          </ion-label>
        </ion-item>
        <ion-item button (click)="openChats()">
          <ion-icon name="chatbubbles-outline" slot="start"></ion-icon>
          <ion-label>
            <h2>Direct Messages</h2>
            <p>Pick up where you left off with friends</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  `,
})
export class DiscoverPage {
  private readonly router = inject(Router);

  openChats(): void {
    void this.router.navigate(['/tabs/chats']);
  }

  openTags(): void {
    void this.router.navigate(['/tabs/tags']);
  }

  openGroupChats(): void {
    void this.router.navigate(['/tabs/group-chats']);
  }
}
