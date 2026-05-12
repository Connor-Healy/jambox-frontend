import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { IPost } from '../../shared/models/post.model';

interface PostResponse {
  id: string;
  userID: string;
  songId: string;
  artistName: string;
  songName: string;
  albumArt: string;
  caption: string;
  createdAt: number;
  externalUri: string;
  previewUrl: string;
  postType: string;
  commentCounter: number;
  likeCounter: number;
  tags: string[];
  liked: boolean;
}

export interface FeedPost extends IPost {
  liked: boolean;
}

export interface CreatePostPayload {
  songId: string;
  artistName: string;
  songName: string;
  albumArt: string;
  caption: string;
  externalUri: string;
  previewUrl: string;
  postType: string;
  tags?: string[];
}

@Injectable({ providedIn: 'root' })
export class PostsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/posts`;

  list(limit = 50, before?: number): Observable<FeedPost[]> {
    return this.http
      .get<PostResponse[]>(this.baseUrl, {
        params: this.buildParams({ limit, before }),
      })
      .pipe(map((items) => items.map(toFeedPost)));
  }

  listByUser(userId: string, limit = 50, before?: number): Observable<FeedPost[]> {
    return this.http
      .get<PostResponse[]>(this.baseUrl, {
        params: this.buildParams({ limit, userId, before }),
      })
      .pipe(map((items) => items.map(toFeedPost)));
  }

  listByTag(tag: string, limit = 50, before?: number): Observable<FeedPost[]> {
    return this.http
      .get<PostResponse[]>(this.baseUrl, {
        params: this.buildParams({ limit, tag, before }),
      })
      .pipe(map((items) => items.map(toFeedPost)));
  }

  private buildParams(values: {
    limit: number;
    before?: number;
    userId?: string;
    tag?: string;
    filter?: string;
  }): Record<string, string> {
    const params: Record<string, string> = { limit: String(values.limit) };
    if (values.before && values.before > 0) {
      params['before'] = String(values.before);
    }
    if (values.userId) {
      params['userId'] = values.userId;
    }
    if (values.tag) {
      params['tag'] = values.tag;
    }
    if (values.filter) {
      params['filter'] = values.filter;
    }
    return params;
  }

  listLiked(limit = 50): Observable<FeedPost[]> {
    return this.http
      .get<PostResponse[]>(this.baseUrl, {
        params: this.buildParams({ limit, filter: 'liked' }),
      })
      .pipe(map((items) => items.map(toFeedPost)));
  }

  create(payload: CreatePostPayload): Observable<FeedPost> {
    return this.http
      .post<PostResponse>(this.baseUrl, payload)
      .pipe(map(toFeedPost));
  }

  delete(postId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${postId}`);
  }

  like(postId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${postId}/like`, {});
  }

  unlike(postId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${postId}/like`);
  }
}

function toFeedPost(response: PostResponse): FeedPost {
  return {
    id: response.id,
    userID: response.userID,
    songId: response.songId,
    artistName: response.artistName ?? '',
    songName: response.songName ?? '',
    albumArt: response.albumArt ?? '',
    caption: response.caption ?? '',
    createdAt: response.createdAt ? new Date(response.createdAt) : new Date(),
    externalUri: response.externalUri ?? '',
    previewUrl: response.previewUrl ?? '',
    postType: response.postType ?? '',
    commentCounter: response.commentCounter ?? 0,
    likeCounter: response.likeCounter ?? 0,
    tags: response.tags ?? [],
    liked: response.liked ?? false,
  };
}
