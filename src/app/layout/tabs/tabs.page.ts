import { Component } from '@angular/core';
import {
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  compassOutline,
  homeOutline,
  notificationsOutline,
  personOutline,
  chatbubbleOutline,
  searchOutline,
} from 'ionicons/icons';

@Component({
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home" href="/tabs/home">
          <ion-icon name="home-outline"></ion-icon>
          <ion-label>Home</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="discover" href="/tabs/discover">
          <ion-icon name="compass-outline"></ion-icon>
          <ion-label>Discover</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="chats" href="/tabs/chats">
          <ion-icon name="chatbubble-outline"></ion-icon>
          <ion-label>Messages</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="search" href="/tabs/search">
          <ion-icon name="search-outline"></ion-icon>
          <ion-label>Search</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="notifications" href="/tabs/notifications">
          <ion-icon name="notifications-outline"></ion-icon>
          <ion-label>Alerts</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile" href="/tabs/profile">
          <ion-icon name="person-outline"></ion-icon>
          <ion-label>Profile</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({
      'home-outline': homeOutline,
      'compass-outline': compassOutline,
      'chatbubble-outline': chatbubbleOutline,
      'search-outline': searchOutline,
      'notifications-outline': notificationsOutline,
      'person-outline': personOutline,
    });
  }
}
