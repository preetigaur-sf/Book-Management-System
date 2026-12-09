import {inject, Getter} from '@loopback/core';
import {
  DefaultCrudRepository,
  BelongsToAccessor,
  repository,
} from '@loopback/repository';
import {
  MessageRecipient,
  MessageRecipientRelations,
} from '../models/message-recipient.model';
import {Message} from '../models/message.model';
import {ChatDataSource} from '../datasources/chat.datasource';
import {MessageRepository} from './message.repository';

export class MessageRecipientRepository extends DefaultCrudRepository<
  MessageRecipient,
  typeof MessageRecipient.prototype.id,
  MessageRecipientRelations
> {
  public readonly message: BelongsToAccessor<
    Message,
    typeof MessageRecipient.prototype.id
  >;

  constructor(
    @inject('datasources.ChatDataSource')
    dataSource: ChatDataSource,
    @repository.getter('MessageRepository')
    messageRepositoryGetter: Getter<MessageRepository>,
  ) {
    super(MessageRecipient, dataSource);

    this.message = this.createBelongsToAccessorFor(
      'message',
      messageRepositoryGetter,
    );

    this.registerInclusionResolver('message', this.message.inclusionResolver);
  }
}
