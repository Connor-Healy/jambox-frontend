import { inject, Injectable } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';

import { SessionService } from '../session/session.service';

@Injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  private readonly navCtrl = inject(NavController);
  private readonly session = inject(SessionService);

  async loginWithGoogle(): Promise<void> {
    this.session.startGoogleLogin();
  }

  stayLoggedIn(): void {
    void this.session.refresh().then((user) => {
      if (user) {
        void this.navCtrl.navigateRoot('/tabs/home', { replaceUrl: true });
      }
    });
  }

  async doLogout(): Promise<void> {
    await this.session.logout();
  }

  isLoggedIn(): boolean {
    return this.session.isAuthenticated();
  }

  getCurrentUserID(): string | null {
    return this.session.current()?.uid ?? null;
  }

  getCurrentUserEmail(): string | null {
    return this.session.current()?.email ?? null;
  }

  getCurrentUserDisplayName(): string | null {
    return this.session.current()?.displayName ?? null;
  }

  getCurrentUserPhotoURL(): string | null {
    return this.session.current()?.photoUrl ?? null;
  }

  async getIdToken(): Promise<string | null> {
    return null;
  }
}
