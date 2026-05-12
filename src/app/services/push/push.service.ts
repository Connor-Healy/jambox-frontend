import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from 'firebase/messaging';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

interface WebPushConfig {
  enabled: boolean;
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

const FIREBASE_CDN_VERSION = '10.14.1';

/**
 * Registers the browser for Firebase Cloud Messaging web push. Auth and data
 * access still go through the BFF; this only handles notification permission,
 * the service worker, and posting the FCM token back to the server.
 */
@Injectable({ providedIn: 'root' })
export class PushService {
  private readonly http = inject(HttpClient);
  private readonly configUrl = `${environment.apiBaseUrl}/notifications`;
  private readonly tokenUrl = `${environment.apiBaseUrl}/notifications/tokens`;

  private listenersAttached = false;
  private currentUserId: string | null = null;

  async initialize(userId: string): Promise<void> {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !('serviceWorker' in navigator)
    ) {
      return;
    }

    try {
      if (!(await isSupported())) {
        return;
      }

      const config = await firstValueFrom(
        this.http.get<WebPushConfig>(`${this.configUrl}/web-push-config`),
      );
      if (!config.enabled) {
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        return;
      }

      const registration = await this.registerServiceWorker(config);
      const app = getApps().length
        ? getApp()
        : initializeApp({
            apiKey: config.apiKey,
            authDomain: config.authDomain,
            projectId: config.projectId,
            storageBucket: config.storageBucket,
            messagingSenderId: config.messagingSenderId,
            appId: config.appId,
          });

      const messaging = getMessaging(app);
      this.attachForegroundListener(messaging);

      const token = await getToken(messaging, {
        vapidKey: config.vapidKey,
        serviceWorkerRegistration: registration,
      });
      this.currentUserId = userId;
      if (token) {
        await this.registerToken(userId, token);
      }
    } catch (error) {
      console.error('[push] Failed to initialize web push', error);
    }
  }

  reset(): void {
    this.currentUserId = null;
  }

  private attachForegroundListener(
    messaging: ReturnType<typeof getMessaging>,
  ): void {
    if (this.listenersAttached) {
      return;
    }
    this.listenersAttached = true;
    onMessage(messaging, (payload) => {
      const title = payload.notification?.title ?? 'Jambox';
      const body = payload.notification?.body ?? '';
      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    });
  }

  private async registerServiceWorker(
    config: WebPushConfig,
  ): Promise<ServiceWorkerRegistration> {
    const firebaseConfig = JSON.stringify({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });
    const script = [
      `importScripts('https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-app-compat.js');`,
      `importScripts('https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-messaging-compat.js');`,
      `firebase.initializeApp(${firebaseConfig});`,
      'const messaging = firebase.messaging();',
      'messaging.onBackgroundMessage((payload) => {',
      '  const notification = payload.notification || {};',
      '  self.registration.showNotification(notification.title || "Jambox", {',
      '    body: notification.body || "",',
      '    data: payload.data || {}',
      '  });',
      '});',
    ].join('\n');
    const blob = new Blob([script], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    return navigator.serviceWorker.register(url);
  }

  private async registerToken(userId: string, token: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<void>(this.tokenUrl, { userId, token }),
      );
    } catch (error) {
      console.error('[push] Failed to register FCM token with backend', error);
    }
  }
}
