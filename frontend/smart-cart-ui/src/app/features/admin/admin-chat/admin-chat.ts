import { Component, OnInit, inject, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, switchMap, tap } from 'rxjs';

import { ChatService } from '../../../core/services/chat.service';
import { ChatMessage } from '../../../core/models/chat-message.model';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-admin-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-chat.html',
  styleUrl: './admin-chat.scss',
})
export class AdminChat implements OnInit, AfterViewInit, OnDestroy {
  private chatService = inject(ChatService);
  private auth = inject(Auth);

  currentUserId!: number;
  currentChatUserId!: string;

  users$: Observable<any[]> = new Observable();
  messages$: Observable<ChatMessage[]> = new Observable();

  selectedUser: any = null;
  message = '';

  private chatObserver!: MutationObserver;

  
ngOnInit(): void {
  const token = this.auth.getToken();

  if (!token) {
    return;
  }

  const payload = JSON.parse(atob(token.split('.')[1]));
  this.currentUserId = Number(payload.id);

  this.users$ = this.chatService.getCurrentChatIdentity().pipe(
    tap(identity => {
      this.currentChatUserId = identity.chatUserId;
    }),
    switchMap(() => this.chatService.getUsers()),
  );
}

  
  ngAfterViewInit(): void {
    this.chatScroll();
  }

  selectUser(user: any): void {
    this.selectedUser = user;

    console.log('Selected User ID:', this.selectedUser.id);

    this.loadConversation();
  }

  loadConversation(): void {
    if (!this.selectedUser) {
      return;
    }

    this.messages$ = this.chatService.getConversation(this.selectedUser.id);
  }

  sendMessage(): void {
    if (!this.message.trim() || !this.selectedUser) {
      return;
    }

    this.chatService.sendMessage(this.message, this.selectedUser.id).subscribe({
      next: () => {
        this.message = '';

        this.loadConversation();
      },
      error: (err) => {
        console.error('Send message error:', err);
      },
    });
  }

  chatScroll(): void {
    setTimeout(() => {
      const container = document.querySelector('.chat-body');

      if (container) {
        this.chatObserver = new MutationObserver(() => {
          container.scrollTop = container.scrollHeight;
        });

        this.chatObserver.observe(container, {
          childList: true,
          subtree: true,
        });

        container.scrollTop = container.scrollHeight;
      }
    }, 50);
  }

  ngOnDestroy(): void {
    if (this.chatObserver) {
      this.chatObserver.disconnect();
    }
  }
}
