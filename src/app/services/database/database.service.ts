import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { IComment } from '../../shared/models/comment.model';
import { ILike } from '../../shared/models/like.model';
import { IPost } from '../../shared/models/post.model';
import { FirebaseAuthService } from '../firebase-auth/firebase-auth.service';
import { FeedPost, PostsService } from '../posts/posts.service';

interface CommentResponse {
  id: string;
  postId: string;
  userID: string;
  postedBy: string;
  content: string;
  likes: number;
  postedAt: number;
}

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private readonly authService = inject(FirebaseAuthService);
  private readonly postsService = inject(PostsService);
  private readonly http = inject(HttpClient);
  private readonly apiBase = environment.apiBaseUrl;

  async addPost(post: IPost): Promise<void> {
    await firstValueFrom(
      this.postsService.create({
        songId: post.songId ?? '',
        artistName: post.artistName ?? '',
        songName: post.songName ?? '',
        albumArt: post.albumArt ?? '',
        caption: post.caption ?? '',
        externalUri: post.externalUri ?? '',
        previewUrl: post.previewUrl ?? '',
        postType: post.postType ?? 'song',
        tags: post.tags ?? [],
      }),
    );
  }

  async deletePost(postId: string): Promise<void> {
    await firstValueFrom(this.postsService.delete(postId));
  }

  getLoggedInUserPosts(): Observable<IPost[]> {
    const userId = this.authService.getCurrentUserID();
    if (!userId) {
      return new Observable<IPost[]>((subscriber) => {
        subscriber.next([]);
        subscriber.complete();
      });
    }
    return this.postsService
      .listByUser(userId)
      .pipe(map((posts) => posts as IPost[]));
  }

  searchForASong(songId: string): Observable<IPost[]> {
    return this.postsService
      .list(200)
      .pipe(
        map((posts: FeedPost[]) =>
          posts.filter((post) => post.songId === songId),
        ),
      );
  }

  getAllPosts(): Observable<IPost[]> {
    return this.postsService.list().pipe(map((posts) => posts as IPost[]));
  }

  async addComment(comment: Omit<IComment, 'id'>): Promise<void> {
    await firstValueFrom(
      this.http.post<CommentResponse>(`${this.apiBase}/comments`, {
        postId: comment.postId,
        content: comment.content,
      }),
    );
  }

  async removeComment(commentId: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`${this.apiBase}/comments/${commentId}`),
    );
  }

  getComments(postID: string): Observable<IComment[]> {
    const params = new HttpParams().set('postId', postID).set('limit', '200');
    return this.http
      .get<CommentResponse[]>(`${this.apiBase}/comments`, { params })
      .pipe(map((items) => items.map(toComment)));
  }

  async likePost(postId: string): Promise<void> {
    await firstValueFrom(this.postsService.like(postId));
  }

  async unlikePost(postId: string): Promise<void> {
    await firstValueFrom(this.postsService.unlike(postId));
  }

  async hasUserLikedPost(postId: string): Promise<boolean> {
    const liked = await firstValueFrom(this.postsService.list(200));
    return liked.some((p) => p.id === postId && p.liked);
  }

  getLikes(_postID: string): Observable<ILike[]> {
    return new Observable<ILike[]>((subscriber) => {
      subscriber.next([]);
      subscriber.complete();
    });
  }
}

function toComment(response: CommentResponse): IComment {
  return {
    id: response.id,
    postId: response.postId,
    userID: response.userID,
    postedBy: response.postedBy ?? '',
    content: response.content ?? '',
    likes: response.likes ?? 0,
    postedAt: response.postedAt
      ? new Date(response.postedAt).toISOString()
      : new Date().toISOString(),
  };
}
