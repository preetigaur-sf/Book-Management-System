import {inject} from '@loopback/core';
import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  Where,
} from '@loopback/repository';
import {
  del,
  get,
  getModelSchemaRef,
  param,
  patch,
  post,
  put,
  requestBody,
  response,
} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';

import {Message} from '../models/message.model';
import {MessageRepository} from '../repositories/message.repository';
import {ChatService} from '../services/chat.service';

export class MessageController {
  constructor(
    @inject('repositories.MessageRepository')
    private messageRepository: MessageRepository,

    @inject('services.ChatService')
    private chatService: ChatService,

    @inject('chat.currentUserId')
    private currentUserId: number,
  ) {}

  @authorize({permissions: ['chat:CreateMessage']})
  @post('/messages')
  @response(200, {
    description: 'Message sent successfully',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Message),
      },
    },
  })
  async createMessage(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['receiverId', 'message'],
            properties: {
              receiverId: {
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
    data: {
      receiverId: number;
      message: string;
    },
  ): Promise<Message> {
    return this.chatService.sendMessage(
      this.currentUserId,
      data.receiverId,
      data.message,
    );
  }

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/messages/count')
  @response(200, {
    description: 'Message count',
    content: {
        'application/json': 
        {
            schema: CountSchema
        }
    },
  })
  async count(@param.where(Message) where?: Where<Message>): Promise<Count> {
    return this.messageRepository.count(where);
  }

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/messages')
  @response(200, {
    description: 'Array of Message model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Message, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.filter(Message) filter?: Filter<Message>,
  ): Promise<Message[]> {
    return this.messageRepository.find(filter);
  }

  @authorize({permissions: ['chat:UpdateMessage']})
  @patch('/messages')
  @response(200, {
    description: 'Message PATCH success count',
    content: {'application/json': {schema: CountSchema}},
  })
  async updateAll(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Message, {partial: true}),
        },
      },
    })
    message: Message,
    @param.where(Message) where?: Where<Message>,
  ): Promise<Count> {
    return this.messageRepository.updateAll(message, where);
  }

  @authorize({permissions: ['chat:ViewMessage']})
  @get('/messages/{id}')
  @response(200, {
    description: 'Message model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Message, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(Message, {exclude: 'where'})
    filter?: FilterExcludingWhere<Message>,
  ): Promise<Message> {
    return this.messageRepository.findById(id, filter);
  }

  @authorize({permissions: ['chat:UpdateMessage']})
  @patch('/messages/{id}')
  @response(204, {
    description: 'Message PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Message, {partial: true}),
        },
      },
    })
    message: Message,
  ): Promise<void> {
    await this.messageRepository.updateById(id, message);
  }

  @authorize({permissions: ['chat:UpdateMessage']})
  @put('/messages/{id}')
  @response(204, {
    description: 'Message PUT success',
  })
  async replaceById(
    @param.path.string('id') id: string,
    @requestBody()
    message: Message,
  ): Promise<void> {
    await this.messageRepository.replaceById(id, message);
  }

  @authorize({permissions: ['chat:DeleteMessage']})
  @del('/messages/{id}')
  @response(204, {
    description: 'Message DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.messageRepository.deleteById(id);
  }
}
