import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface SpotifyStatusResponse {
  connected: boolean;
}

@Injectable({ providedIn: 'root' })
export class SpotifyService {
  private readonly baseUrl = `${environment.apiBaseUrl}/spotify`;
  private readonly http = inject(HttpClient);

  startLogin(): void {
    window.location.href = `${this.baseUrl}/login`;
  }

  status(): Observable<SpotifyStatusResponse> {
    return this.http.get<SpotifyStatusResponse>(`${this.baseUrl}/status`);
  }

  disconnect(): Observable<void> {
    return this.http.delete<void>(this.baseUrl);
  }

  searchTracks(query: string, limit = 8): Observable<unknown> {
    const params = new HttpParams().set('query', query).set('limit', limit);
    return this.http.get(`${this.baseUrl}/search`, { params });
  }
}
