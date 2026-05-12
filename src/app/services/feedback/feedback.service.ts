import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../core/api/api.config';

export interface FeedbackResponse {
  id: string;
}

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly http = inject(HttpClient);

  submit(content: string, userId?: string | null): Observable<FeedbackResponse> {
    return this.http.post<FeedbackResponse>(`${this.baseUrl}/feedback`, {
      content,
      userId: userId ?? null,
    });
  }
}
