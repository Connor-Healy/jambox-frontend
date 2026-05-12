import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../core/api/api.config';

@Injectable({ providedIn: 'root' })
export class YoutubeService {
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly http = inject(HttpClient);

  search(query: string, filter: 'relevance' | 'date' | 'viewCount' = 'relevance', limit = 10): Observable<unknown> {
    const params = new HttpParams()
      .set('query', query)
      .set('filter', filter)
      .set('limit', limit);
    return this.http.get(`${this.baseUrl}/youtube/search`, { params });
  }
}
