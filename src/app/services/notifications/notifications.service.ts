import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { INotification } from '../../shared/models/notification.model';

interface NotificationResponse {
  id: string;
  userId: string;
  body: string;
  type: string;
  read: boolean;
  createdAt: number;
  chatRoomID?: string | null;
}

export interface NotificationPreferences {
  likes: boolean;
  comments: boolean;
  follows: boolean;
  messages: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/notifications`;

  getReadNotifications(_userId: string): Observable<INotification[]> {
    return this.fetch(true);
  }

  getUnreadNotifications(_userId: string): Observable<INotification[]> {
    return this.fetch(false);
  }

  markAsRead(notificationId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${notificationId}/read`, {});
  }

  deleteNotification(notificationId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${notificationId}`);
  }

  getPreferences(): Observable<NotificationPreferences> {
    return this.http.get<NotificationPreferences>(`${this.baseUrl}/preferences`);
  }

  updatePreferences(prefs: NotificationPreferences): Observable<NotificationPreferences> {
    return this.http.put<NotificationPreferences>(`${this.baseUrl}/preferences`, prefs);
  }

  private fetch(read: boolean): Observable<INotification[]> {
    const params = new HttpParams().set('read', String(read)).set('limit', '50');
    return this.http
      .get<NotificationResponse[]>(this.baseUrl, { params })
      .pipe(map((items) => items.map(toNotification)));
  }
}

function toNotification(response: NotificationResponse): INotification {
  return {
    id: response.id,
    userId: response.userId,
    body: response.body ?? '',
    type: response.type ?? '',
    read: response.read,
    createdAt: response.createdAt ? new Date(response.createdAt) : new Date(0),
    chatRoomID: response.chatRoomID ?? undefined,
  };
}
