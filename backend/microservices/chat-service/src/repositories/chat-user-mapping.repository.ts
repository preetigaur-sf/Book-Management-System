import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {ChatUserMapping} from '../models/chat-user-mapping.model';
import {ChatDataSource} from '../datasources/chat.datasource';

export class ChatUserMappingRepository extends DefaultCrudRepository<
  ChatUserMapping,
  typeof ChatUserMapping.prototype.smartCartUserId
> {
  constructor(
    @inject('datasources.ChatDataSource')
    dataSource: ChatDataSource,
  ) {
    super(ChatUserMapping, dataSource);
  }
}