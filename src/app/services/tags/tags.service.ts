import { inject, Injectable } from '@angular/core';

import { API_BASE_URL } from '../../core/api/api.config';

@Injectable({ providedIn: 'root' })
export class TagsService {
  private readonly baseUrl = inject(API_BASE_URL);

  getTaggedPostsEndpoint(tag: string): string {
    return `${this.baseUrl}/tags/${encodeURIComponent(tag)}/posts`;
  }
}
