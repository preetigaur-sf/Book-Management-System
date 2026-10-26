
import {inject} from '@loopback/core';
import {DefaultCrudRepository, juggler} from '@loopback/repository';
import {ChatUserMapping} from '../models/chat-user-mapping.model';

export class ChatUserMappingRepository extends DefaultCrudRepository<
  ChatUserMapping,
  typeof ChatUserMapping.prototype.smartCartUserId
> {
  constructor(
    @inject('datasources.chatDb')
    dataSource: juggler.DataSource,
  ) {
    super(ChatUserMapping, dataSource);
  }
}
