import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { PushService } from '../push/push.service';

interface SessionResponse {
  authenticated: boolean;
  uid?: string;
  email?: string;
  displayName?: string;
  photoUrl?: string;
}

export interface SessionUser {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);
  private readonly navCtrl = inject(NavController);
  private readonly pushService = inject(PushService);

  private readonly userSignal = signal<SessionUser | null>(null);
  private readonly readySignal = signal<boolean>(false);
  private inflightRefresh: Promise<SessionUser | null> | null = null;
  private pushInitializedFor: string | null = null;

  readonly user = computed(() => this.userSignal());
  readonly isAuthenticated = computed(() => this.userSignal() !== null);
  readonly isReady = computed(() => this.readySignal());

  refresh(): Promise<SessionUser | null> {
    if (this.inflightRefresh) {
      return this.inflightRefresh;
    }
    this.inflightRefresh = firstValueFrom(
      this.http.get<SessionResponse>(`${environment.apiBaseUrl}/auth/me`)
    )
      .then((response) => {
        if (!response?.authenticated || !response.uid) {
          this.userSignal.set(null);
          this.pushInitializedFor = null;
          this.pushService.reset();
          return null;
        }
        const user: SessionUser = {
          uid: response.uid,
          email: response.email ?? '',
          displayName: response.displayName ?? '',
          photoUrl: response.photoUrl ?? '',
        };
        this.userSignal.set(user);
        if (this.pushInitializedFor !== user.uid) {
          this.pushInitializedFor = user.uid;
          // Fire and forget — push init is best-effort and never blocks login.
          void this.pushService.initialize(user.uid);
        }
        return user;
      })
      .catch(() => {
        this.userSignal.set(null);
        return null;
      })
      .finally(() => {
        this.readySignal.set(true);
        this.inflightRefresh = null;
      });
    return this.inflightRefresh;
  }

  startGoogleLogin(): void {
    window.location.href = `${environment.apiBaseUrl}/auth/google/login`;
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<void>(`${environment.apiBaseUrl}/auth/logout`, {})
      );
    } finally {
      this.userSignal.set(null);
      this.readySignal.set(true);
      this.pushInitializedFor = null;
      this.pushService.reset();
      void this.navCtrl.navigateRoot('/login', { replaceUrl: true });
    }
  }

  current(): SessionUser | null {
    return this.userSignal();
  }
}
