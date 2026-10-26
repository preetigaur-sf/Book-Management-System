import {inject, service} from '@loopback/core';
import {
  authenticate,
  STRATEGY,
  AuthenticationBindings,
} from 'loopback4-authentication';
import {OPERATION_SECURITY_SPEC} from '@sourceloop/core';
import {UserProfile} from '@loopback/security';
import {authorize} from 'loopback4-authorization';
import {Permissions} from '../authorization/permissions';
import {
  post,
  get,
  patch,
  requestBody,
  response,
  param,
  HttpErrors,
} from '@loopback/rest';
import {repository} from '@loopback/repository';

import {UserRepository} from '../repositories';
import {ChatService} from '../services';

export class ChatController {
  constructor(
    @service(ChatService)
    public chatService: ChatService,

    @repository(UserRepository)
    public userRepository: UserRepository,
  ) {}

  @authenticate(STRATEGY.BEARER, {
    passReqToCallback: true,
  })
  @authorize({
    permissions: [Permissions.CreateChat],
  })
  @post('/chat/send', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Send Chat Messages',
      },
    },
  })
  async sendMessage(
    @inject(AuthenticationBindings.CURRENT_USER)
    currentUser: UserProfile,

    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['message'],
            properties: {
              receiver_id: {
                type: 'number',
              },
              message: {
                type: 'string',
              },
            },
          },
        },
      },
    })
    body: {
      receiver_id?: number;
      message: string;
    },
  ): Promise<any> {
    const currentUserId = Number(currentUser.id);

    const roleName =
      typeof currentUser.role === 'string'
        ? currentUser.role
        : currentUser.role?.name;

    console.log('Current User ID:', currentUserId);
    console.log('Current User Role:', currentUser.role);

    let receiverId: number;

    if (roleName === 'USER') {
      const admin = await this.userRepository.findOne({
        where: {
          role_id: 1,
        },
        fields: {
          id: true,
        },
      });

      if (!admin) {
        throw new HttpErrors.NotFound('Admin user not found');
      }

      receiverId = Number(admin.id);
    } else if (roleName === 'ADMIN') {
      if (!body.receiver_id) {
        throw new HttpErrors.BadRequest('receiver_id is required for admin');
      }

      receiverId = Number(body.receiver_id);

      const user = await this.userRepository.findOne({
        where: {
          id: receiverId,
          role_id: 2,
        },
        fields: {
          id: true,
        },
      });

      if (!user) {
        throw new HttpErrors.NotFound('Selected user not found');
      }
    } else {
      throw new HttpErrors.Forbidden('Invalid User role');
    }

    console.log('Receiver ID:', receiverId);

    return this.chatService.sendMessage(
      currentUserId,
      receiverId,
      body.message,
    );
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.ReadChat],
  })
  @get('/chat/admin', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Get Admin User',
      },
    },
  })
  async getAdmin(): Promise<any> {
    const admin = await this.userRepository.findOne({
      where: {
        role_id: 1,
      },
      fields: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
      },
    });

    if (!admin) {
      throw new HttpErrors.NotFound('Admin User Not Found');
    }

    return admin;
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.ReadChat],
  })
  @get('/chat/users', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Get All Users For Admin Chat',
      },
    },
  })
  async getUsers(): Promise<any[]> {
    return this.userRepository.find({
      where: {
        role_id: 2,
      },
      fields: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
      },
      order: ['first_name ASC'],
    });
  }

  @authenticate(STRATEGY.BEARER, {
    passReqToCallback: true,
  })
  @authorize({
    permissions: [Permissions.ReadChat],
  })
  @get('/chat/conversation/{userId}', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Conversation',
      },
    },
  })
  async getConversation(
    @inject(AuthenticationBindings.CURRENT_USER)
    currentUser: UserProfile,

    @param.path.number('userId')
    userId: number,
  ): Promise<any> {
    const currentUserId = Number(currentUser.id);

    const roleName =
      typeof currentUser.role === 'string'
        ? currentUser.role
        : currentUser.role?.name;

    console.log('Current User ID:', currentUserId);
    console.log('Current User Role:', currentUser.role);

    let receiverId: number;

    if (roleName === 'USER') {
      const admin = await this.userRepository.findOne({
        where: {
          role_id: 1,
        },
        fields: {
          id: true,
        },
      });

      if (!admin) {
        throw new HttpErrors.NotFound('Admin User Not Found');
      }

      receiverId = Number(admin.id);
    } else if (roleName === 'ADMIN') {
      receiverId = Number(userId);

      const user = await this.userRepository.findOne({
        where: {
          id: receiverId,
          role_id: 2,
        },
        fields: {
          id: true,
        },
      });

      if (!user) {
        throw new HttpErrors.NotFound('Selected User Not Found');
      }
    } else {
      throw new HttpErrors.Forbidden('Invalid User Role');
    }

    console.log('Conversation Receiver ID:', receiverId);

    return this.chatService.getConversation(currentUserId, receiverId);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.UpdateChat],
  })
  @patch('/chat/read/{id}', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Message marked as read',
      },
    },
  })
  async markAsRead(
    @inject(AuthenticationBindings.CURRENT_USER)
    currentUser: UserProfile,

    @param.path.string('id')
    id: string,
  ): Promise<{message: string}> {
    await this.chatService.markAsRead(id, Number(currentUser.id));

    return {
      message: 'Message Marked As Read',
    };
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.ReadChat],
  })
  @get('/chat/me', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Get Current User Chat Identity',
      },
    },
  })
  async getCurrentChatIdentity(
    @inject(AuthenticationBindings.CURRENT_USER)
    currentUser: UserProfile,
  ): Promise<{userId: number; chatUserId: string}> {
    const userId = Number(currentUser.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new HttpErrors.Unauthorized('Invalid current user');
    }

    const chatUserId =
      await this.chatService.getChatUserId(userId);

    return {
      userId,
      chatUserId,
    };
  }
}
