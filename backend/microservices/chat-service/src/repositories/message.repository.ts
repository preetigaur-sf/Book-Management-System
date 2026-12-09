import {DefaultCrudRepository} from '@loopback/repository';
import {Message, MessageRelations} from '../models/message.model';
import {ChatDataSource} from '../datasources/chat.datasource';
import {inject} from '@loopback/core';
import {ChatUserMappingRepository} from './chat-user-mapping.repository';
import {HttpErrors} from '@loopback/rest';
import {randomUUID} from 'crypto';

export class MessageRepository extends DefaultCrudRepository<
  Message,
  typeof Message.prototype.id,
  MessageRelations
> {
  constructor(
    @inject('datasources.ChatDataSource')
    dataSource: ChatDataSource,

    @inject('repositories.ChatUserMappingRepository')
    private readonly chatUserMappingRepository: ChatUserMappingRepository,
  ) {
    super(Message, dataSource);
  }

  async getOrCreateChatUserId(smartCartUserId: number): Promise<string> {
    if (!Number.isSafeInteger(smartCartUserId) || smartCartUserId <= 0) {
      throw new HttpErrors.BadRequest('Invalid user id');
    }

    const existingMapping = await this.chatUserMappingRepository
      .findById(smartCartUserId)
      .catch(() => null);

    if (existingMapping) {
      return existingMapping.chatUserId;
    }
    const chatUserId = randomUUID();
    const mapping = await this.chatUserMappingRepository.create({
      smartCartUserId,
      chatUserId,
      createdAt: new Date(),
    });
    return mapping.chatUserId;
  }
}
