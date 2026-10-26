
import {Getter, inject} from '@loopback/core';
import {
  DataObject,
 Options,
  juggler,
  repository,
} from '@loopback/repository';
import {HttpErrors} from '@loopback/rest';
import {randomUUID} from 'node:crypto';
import {AuthenticationBindings} from 'loopback4-authentication';
import {IAuthUserWithPermissions} from '@sourceloop/core';
import {
  MessageRecipient,
  MessageRecipientRepository as SourceLoopMessageRecipientRepository,
  MessageRepository,
} from '@sourceloop/chat-service';

import {ChatUserMappingRepository} from './chat-user-mapping.repository';

async function resolveChatUserId(
  mappingRepository: ChatUserMappingRepository,
  smartCartUserId: number,
): Promise<string> {
  if (
    !Number.isSafeInteger(smartCartUserId) ||
    smartCartUserId <= 0
  ) {
    throw new HttpErrors.BadRequest(
      'Invalid SmartCart user ID',
    );
  }

  let mapping = await mappingRepository.findOne({
    where: {smartCartUserId},
  });

  if (!mapping) {
    try {
      mapping = await mappingRepository.create({
        smartCartUserId,
        chatUserId: randomUUID(),
      });
    } catch (error) {
      // Handle another request creating the same mapping.
      mapping = await mappingRepository.findOne({
        where: {smartCartUserId},
      });

      if (!mapping) {
        throw error;
      }
    }
  }

  return mapping.chatUserId;
}

export class MappedMessageRecipientRepository extends SourceLoopMessageRecipientRepository {
  constructor(
    @inject('datasources.chatDb')
    dataSource: juggler.DataSource,

    @inject.getter(AuthenticationBindings.CURRENT_USER)
    getCurrentUser: Getter<IAuthUserWithPermissions | undefined>,

    @repository.getter('MessageRepository')
    messageRepositoryGetter: Getter<MessageRepository>,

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

      const chatUserId = await resolveChatUserId(
        mappingRepository,
        smartCartUserId,
      );

      return {
        ...user,
        id: chatUserId,
        userTenantId: chatUserId,
      };
    };

    super(
      dataSource,
      getMappedCurrentUser,
      messageRepositoryGetter,
    );
  }

  override async create(
    entity: DataObject<MessageRecipient>,
    options?: Options,
  ): Promise<MessageRecipient> {
    const recipientId = entity.recipientId;

    if (!recipientId) {
      throw new HttpErrors.BadRequest(
        'recipientId is required',
      );
    }

    // Accept an existing Chat UUID as-is; map numeric SmartCart IDs.
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        recipientId,
      );

    const mappedRecipientId = isUuid
      ? recipientId
      : await resolveChatUserId(
          this.mappingRepository,
          Number(recipientId),
        );

    return super.create(
      {
        ...entity,
        recipientId: mappedRecipientId,
      },
      options,
    );
  }
}
