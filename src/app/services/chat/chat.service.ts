import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { IPrivateChatRoom } from '../../shared/models/private-chat.model';
import { IGroupChatRoom } from '../../shared/models/group-chat.model';
import { IMessage } from '../../shared/models/message.model';

interface PrivateChatResponse {
  id: string;
  members: string[];
  lastMessage: string | null;
  lastMessageTime: number;
}

interface GroupChatResponse {
  id: string;
  name: string;
  admin: string;
  members: string[];
  lastMessage: string | null;
  lastMessageTime: number;
}

interface MessageResponse {
  id: string;
  chatRoomID: string;
  senderID: string;
  senderName: string;
  message: string;
  createdAt: number;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/chats`;

  getPrivateChatRooms(_userID: string): Observable<IPrivateChatRoom[]> {
    return this.http
      .get<PrivateChatResponse[]>(`${this.baseUrl}/private`)
      .pipe(map((items) => items.map(toPrivate)));
  }

  getGroupChatRooms(_userID: string): Observable<IGroupChatRoom[]> {
    return this.http
      .get<GroupChatResponse[]>(`${this.baseUrl}/group`)
      .pipe(map((items) => items.map(toGroup)));
  }

  getChatRoomMessages(chatRoomId: string): Observable<IMessage[]> {
    const params = new HttpParams().set('limit', '500');
    return this.http
      .get<MessageResponse[]>(`${this.baseUrl}/${chatRoomId}/messages`, { params })
      .pipe(map((items) => items.map(toMessage)));
  }

  getLastChatRoomMessage(chatRoomId: string): Observable<IMessage[]> {
    const params = new HttpParams().set('limit', '1');
    return this.http
      .get<MessageResponse[]>(`${this.baseUrl}/${chatRoomId}/messages`, { params })
      .pipe(
        map((items) => items.slice(-1).map(toMessage)),
      );
  }

  async createPrivateChatRoom(members: string[]): Promise<string> {
    const currentUid = members[0];
    const otherUid = members.find((m) => m !== currentUid) ?? members[1];
    const response = await firstValueFrom(
      this.http.post<PrivateChatResponse>(`${this.baseUrl}/private`, {
        otherUserId: otherUid,
      }),
    );
    return response.id;
  }

  async createGroupChatRoom(
    name: string,
    members: string[],
    _admin: string,
  ): Promise<string> {
    const response = await firstValueFrom(
      this.http.post<GroupChatResponse>(`${this.baseUrl}/group`, {
        name,
        members,
      }),
    );
    return response.id;
  }

  async createChatMessage(
    chatRoomID: string,
    _senderID: string,
    _senderName: string,
    message: string,
  ): Promise<void> {
    await firstValueFrom(
      this.http.post<MessageResponse>(
        `${this.baseUrl}/${chatRoomID}/messages`,
        { message },
      ),
    );
  }

  async deletePrivateChatRoom(chatRoomID: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`${this.baseUrl}/private/${chatRoomID}`),
    );
  }

  async deleteGroupChatRoom(_chatRoomID: string): Promise<void> {
    throw new Error('Group chat deletion is not supported yet.');
  }

  async deleteChatRoomMessage(chatMessageId: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`${this.baseUrl}/messages/${chatMessageId}`),
    );
  }
}

function toPrivate(response: PrivateChatResponse): IPrivateChatRoom {
  return {
    id: response.id,
    members: response.members ?? [],
    lastMessage: response.lastMessage ?? '',
    lastMessageTime: response.lastMessageTime
      ? new Date(response.lastMessageTime)
      : undefined,
  };
}

function toGroup(response: GroupChatResponse): IGroupChatRoom {
  return {
    id: response.id,
    name: response.name ?? '',
    admin: response.admin ?? '',
    members: response.members ?? [],
    lastMessage: response.lastMessage ?? '',
    lastMessageTime: response.lastMessageTime
      ? new Date(response.lastMessageTime)
      : undefined,
  };
}

function toMessage(response: MessageResponse): IMessage {
  return {
    id: response.id,
    chatRoomID: response.chatRoomID,
    senderID: response.senderID,
    senderName: response.senderName ?? '',
    message: response.message ?? '',
    createdAt: response.createdAt ? new Date(response.createdAt) : new Date(0),
  };
}
