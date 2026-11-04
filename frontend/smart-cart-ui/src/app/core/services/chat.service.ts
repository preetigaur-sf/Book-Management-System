
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { Api } from './api';
import { ChatMessage } from '../models/chat-message.model';

interface ChatIdentity {
  userId: number;
  chatUserId: string;
}

interface BackendChatMessage {
  id: string;
  body: string;
  createdBy: string;
  createdOn: string;
  toUserId: string;
  channelId: string;
}

@Injectable({
  providedIn: 'root',
})


export class ChatService {
  private api = inject(Api);

  getCurrentChatIdentity(): Observable<ChatIdentity> {
    return this.api.get<ChatIdentity>('chat/me');
  }

  private mapMessage(msg: BackendChatMessage): ChatMessage {
    return {
      id: msg.id,
      sender_id: msg.createdBy,
      receiver_id: msg.toUserId,
      message: msg.body,
      is_read: false,
      created_at: new Date(msg.createdOn),
    };
  }

  sendMessage(
    message: string,
    receiverId?: number,
  ): Observable<ChatMessage> {
    const body: {
      message: string;
      receiver_id?: number;
    } = {message};

    if (receiverId !== undefined) {
      body.receiver_id = receiverId;
    }

    return this.api.post<BackendChatMessage>('chat/send', body).pipe(map((msg) => this.mapMessage(msg)));
  }

  getConversation(userId: number): Observable<ChatMessage[]> {
    return this.api.get<BackendChatMessage[]>(`chat/conversation/${userId}`).pipe(map((messages) => messages.map((msg) => this.mapMessage(msg))));
  }

  getAdmin(): Observable<any> {
    return this.api.get<any>('chat/admin');
  }

  markAsRead(id: string): Observable<void> {
    return this.api.patch<void>(`chat/read/${id}`, {});
  }

  getUsers(): Observable<any[]> {
    return this.api.get<any[]>('chat/users');
  }
}
