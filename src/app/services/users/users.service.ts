import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { IUser } from '../../shared/models/extended-user.model';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  lowerDisplayName: string;
}

interface UserProfileResponse {
  uid: string;
  email: string;
  displayName: string;
  lowerDisplayName: string;
  photoUrl: string | null;
  bio: string | null;
  followersCount: number;
  followingCount: number;
  followers: string[];
  following: string[];
  blockedUsers: string[];
  createdAt: number;
}

interface UserSummaryResponse {
  uid: string;
  displayName: string;
  photoUrl: string | null;
  bio: string | null;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly baseUrl = environment.apiBaseUrl;
  private readonly http = inject(HttpClient);

  getProfileEndpoint(userId: string): string {
    return `${this.baseUrl}/users/${userId}`;
  }

  checkIfUsernameExists(displayName: string): Observable<AppUser[]> {
    const lowerName = displayName.trim().toLowerCase();
    if (!lowerName) {
      return of([]);
    }
    return this.http.get<AppUser[]>(
      `${this.baseUrl}/users/check-username`,
      { params: { displayName: lowerName } },
    );
  }

  createUser(user: Pick<AppUser, 'uid' | 'email' | 'displayName'>): Observable<AppUser> {
    return this.http.post<AppUser>(`${this.baseUrl}/users`, user);
  }

  getCurrentProfile(): Observable<IUser | null> {
    return this.http
      .get<UserProfileResponse>(`${this.baseUrl}/users/me`)
      .pipe(map(toUser));
  }

  getUserByID(userId: string): Observable<IUser | null> {
    return this.http
      .get<UserProfileResponse>(`${this.baseUrl}/users/${userId}`)
      .pipe(map(toUser));
  }

  getUsersByQuery(searchQuery: string): Observable<IUser[]> {
    const term = searchQuery.trim();
    if (!term) {
      return of([]);
    }
    const params = new HttpParams().set('q', term);
    return this.http
      .get<UserSummaryResponse[]>(`${this.baseUrl}/users`, { params })
      .pipe(map((items) => items.map(toUserFromSummary)));
  }

  upsertUserProfile(user: IUser): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/users/me`, {
        bio: user.bio ?? '',
        displayName: user.displayName,
        photoUrl: user.photoURL ?? '',
      });
  }

  updateBio(_userId: string, bio: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/users/me`, { bio });
  }

  updateDisplayName(_userId: string, displayName: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/users/me`, { displayName });
  }

  uploadProfilePhoto(file: File): Observable<{ photoUrl: string }> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ photoUrl: string }>(
      `${this.baseUrl}/media/profile-photo`,
      form,
    );
  }
}

function toUser(response: UserProfileResponse | null): IUser | null {
  if (!response) {
    return null;
  }
  return {
    uid: response.uid,
    email: response.email ?? '',
    displayName: response.displayName ?? '',
    lowerDisplayName: response.lowerDisplayName ?? '',
    photoURL: response.photoUrl ?? '',
    bio: response.bio ?? '',
    followers: response.followers ?? [],
    following: response.following ?? [],
    blockedUsers: response.blockedUsers ?? [],
    createdAt: response.createdAt
      ? new Date(response.createdAt)
      : new Date(0),
  };
}

function toUserFromSummary(summary: UserSummaryResponse): IUser {
  return {
    uid: summary.uid,
    email: '',
    displayName: summary.displayName ?? '',
    lowerDisplayName: (summary.displayName ?? '').toLowerCase(),
    photoURL: summary.photoUrl ?? '',
    bio: summary.bio ?? '',
    followers: [],
    following: [],
    blockedUsers: [],
    createdAt: new Date(0),
  };
}
