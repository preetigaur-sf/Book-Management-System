import {inject} from '@loopback/core';
import {get, patch, param} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';

import {ChatService} from '../services/chat.service';
import {UserServiceProxy} from '../services/user-service-proxy';

export class ChatController {
  constructor(
    @inject('chat.currentUserId')
    private currentUserId: number,

    @inject('services.ChatService')
    private chatService: ChatService,

    @inject('services.UserServiceProxy')
    private userServiceProxy: UserServiceProxy,
  ) {}

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/chat/me')
  async getCurrentChatIdentity() {
    const chatUserId = await this.chatService.getChatUserId(
      this.currentUserId,
    );

    return {
      userId: this.currentUserId,
      chatUserId,
    };
  }

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/chat/admin')
  async getAdmin(
    @param.header.string('Authorization') authorization: string,
  ) {
    const users = await this.userServiceProxy.getUsers(authorization);
    const admin = users.find(user => user.role_id === 1);

    if (!admin) {
      throw new Error('Admin user not found');
    }

    return admin;
  }

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/chat/users')
  async getUsers(
    @param.header.string('Authorization') authorization: string,
  ) {
    const users = await this.userServiceProxy.getUsers(authorization);

    return users.filter(
      user => user.role_id !== 1 && user.id !== this.currentUserId,
    );
  }

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/chat/conversation/{userId}')
  async getConversation(
    @param.path.number('userId') userId: number,
  ) {
    return this.chatService.getConversation(this.currentUserId, userId);
  }

  @authorize({permissions: ['chat:ViewMessageRecipient']})
  @patch('/chat/read/{messageId}')
  async markAsRead(
    @param.path.string('messageId') messageId: string,
  ): Promise<void> {
    await this.chatService.MarkAsRead(messageId, this.currentUserId);
  }
}
