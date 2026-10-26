
import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {ChatDbDataSource} from '../datasources/chat-db.datasource';
import {ChatChannel, ChatChannelRelations} from '../models/chat-channel.model';

export class ChatChannelRepository extends DefaultCrudRepository<
  ChatChannel,
  typeof ChatChannel.prototype.id,
  ChatChannelRelations
> {
  constructor(
    @inject('datasources.chatDb')
    dataSource: ChatDbDataSource,
  ) {
    super(ChatChannel, dataSource);
  }
}
