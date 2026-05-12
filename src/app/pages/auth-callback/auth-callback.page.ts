import { Component, OnInit, inject } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

import { SessionService } from '../../services/session/session.service';

@Component({
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Signing you in</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div
        style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 1rem;"
      >
        <ion-spinner name="crescent"></ion-spinner>
        <p>Finishing sign-in&hellip;</p>
      </div>
    </ion-content>
  `,
})
export class AuthCallbackPage implements OnInit {
  private readonly session = inject(SessionService);

  async ngOnInit(): Promise<void> {
    const user = await this.session.refresh();
    // Use a full page navigation here so the freshly mounted app starts with a
    // clean ion-router-outlet stack (otherwise the auth-callback view stays
    // layered behind /tabs/home, which causes tab content to appear stuck).
    const target = user ? '/tabs/home' : '/login';
    window.location.replace(target);
  }
}
