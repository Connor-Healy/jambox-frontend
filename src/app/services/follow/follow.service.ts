import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

interface FollowStatusResponse {
  following: boolean;
}

@Injectable({ providedIn: 'root' })
export class FollowService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/users`;

  followUser(userIdToFollow: string): Promise<void> {
    return firstValueFrom(
      this.http.post<FollowStatusResponse>(
        `${this.baseUrl}/${userIdToFollow}/follow`,
        {},
      ),
    ).then(() => undefined);
  }

  unfollowUser(userIdToUnfollow: string): Promise<void> {
    return firstValueFrom(
      this.http.delete<FollowStatusResponse>(
        `${this.baseUrl}/${userIdToUnfollow}/follow`,
      ),
    ).then(() => undefined);
  }

  async isFollowing(targetUserId: string): Promise<boolean> {
    try {
      const result = await firstValueFrom(
        this.http.get<FollowStatusResponse>(
          `${this.baseUrl}/${targetUserId}/follow-status`,
        ),
      );
      return result.following;
    } catch {
      return false;
    }
  }

  async getFollowers(userId: string): Promise<string[]> {
    const profile = await firstValueFrom(
      this.http.get<{ followers?: string[] }>(`${this.baseUrl}/${userId}`),
    ).catch(() => null);
    return profile?.followers ?? [];
  }

  async getFollowing(userId: string): Promise<string[]> {
    const profile = await firstValueFrom(
      this.http.get<{ following?: string[] }>(`${this.baseUrl}/${userId}`),
    ).catch(() => null);
    return profile?.following ?? [];
  }
}
