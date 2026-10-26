import {Getter, inject} from '@loopback/core';
import {repository, juggler} from '@loopback/repository';
import {HttpErrors} from '@loopback/rest';
import {randomUUID} from 'node:crypto';
import {AuthenticationBindings} from 'loopback4-authentication';
import {IAuthUserWithPermissions} from '@sourceloop/core';
import {MessageRepository as SourceLoopMessageRepository} from '@sourceloop/chat-service';

import {ChatUserMappingRepository} from './chat-user-mapping.repository';

export class MappedMessageRepository extends SourceLoopMessageRepository {
  constructor(
    @inject('datasources.chatDb')
    dataSource: juggler.DataSource,

    @inject.getter(AuthenticationBindings.CURRENT_USER)
    getCurrentUser: Getter<IAuthUserWithPermissions | undefined>,

    @repository.getter('MessageRecipientRepository')
    messageRecipientRepositoryGetter: Getter<unknown>,

    @repository.getter('MessageRepository')
    messageRepositoryGetter: Getter<unknown>,

    @repository.getter('AttachmentFileRepository')
    attachmentFileRepositoryGetter: Getter<unknown>,

    @repository(ChatUserMappingRepository)
    private readonly mappingRepository: ChatUserMappingRepository,
  ) {
    const getMappedCurrentUser: Getter<
      IAuthUserWithPermissions | undefined
    > = async () => {
      const user = await getCurrentUser();

      if (!user) {
        return undefined;
      }

      const smartCartUserId = Number(user.id);

      if (!Number.isSafeInteger(smartCartUserId) || smartCartUserId <= 0) {
        throw new HttpErrors.Unauthorized('Invalid SmartCart user ID');
      }

      const chatUserId = await this.resolveChatUserId(smartCartUserId);

      return {
        ...user,
        id: chatUserId,
        userTenantId: chatUserId,
      };
    };

    super(
      dataSource,
      getMappedCurrentUser,
      messageRecipientRepositoryGetter as Getter<any>,
      messageRepositoryGetter as Getter<any>,
      attachmentFileRepositoryGetter as Getter<any>,
    );
  }

  override async create(
    entity: import('@loopback/repository').DataObject<
      import('@sourceloop/chat-service').Message
    >,
    options?: import('@loopback/repository').Options,
  ): Promise<import('@sourceloop/chat-service').Message> {
    if (!entity.channelId) {
      throw new HttpErrors.BadRequest('channelId is required');
    }

    return super.create(entity, options);
  }

  async resolveChatUserId(smartCartUserId: number): Promise<string> {
    if (!Number.isSafeInteger(smartCartUserId) || smartCartUserId <= 0) {
      throw new HttpErrors.BadRequest('Invalid SmartCart recipient ID');
    }

    let mapping = await this.mappingRepository.findOne({
      where: {smartCartUserId},
    });

    if (!mapping) {
      try {
        mapping = await this.mappingRepository.create({
          smartCartUserId,
          chatUserId: randomUUID(),
        });
      } catch (error) {
        // Another request may have created the mapping concurrently.
        mapping = await this.mappingRepository.findOne({
          where: {smartCartUserId},
        });

        if (!mapping) {
          throw error;
        }
      }
    }

    return mapping.chatUserId;
  }

  
  async mapRecipientId(recipientId: string | number): Promise<string> {
    const smartCartRecipientId = Number(recipientId);

    if (
      !Number.isSafeInteger(smartCartRecipientId) ||
      smartCartRecipientId <= 0
    ) {
      throw new HttpErrors.BadRequest('Invalid recipientId');
    }

    return this.resolveChatUserId(smartCartRecipientId);
  }
}
