
import {repository} from '@loopback/repository';
import {HttpErrors} from '@loopback/rest';
import {createHash} from 'crypto';
import {
  MessageRepository,
  MessageRecipientRepository,
} from '@sourceloop/chat-service';

import {MappedMessageRepository} from '../repositories/mapped-message.repository';
import {MappedMessageRecipientRepository} from '../repositories/mapped-message-recipient.repository';

const UUID_NAMESPACE = Buffer.from(
  '6ba7b8109dad11d180b400c04fd430c8',
  'hex',
);

function createUuid(name: string): string {
  const hash = createHash('sha1').update(Buffer.concat([UUID_NAMESPACE, Buffer.from(name, 'utf8')]))
    .digest();

  // Set UUID version 5 and RFC 4122 variant bits.
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;

  const hex = hash.subarray(0, 16).toString('hex');

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}

export class ChatService {
  constructor(
    @repository(MessageRepository)
    private readonly messageRepository: MappedMessageRepository,

    @repository(MessageRecipientRepository)
    private readonly messageRecipientRepository: MappedMessageRecipientRepository,
  ) {}

  private async getChannelDetails(
    firstUserId: number,
    secondUserId: number,
  ): Promise<{
    channelId: string;
    firstChatUserId: string;
    secondChatUserId: string;
  }> {
    if (
      !Number.isSafeInteger(firstUserId) ||
      !Number.isSafeInteger(secondUserId) ||
      firstUserId <= 0 ||
      secondUserId <= 0
    ) {
      throw new HttpErrors.BadRequest('Invalid user ID');
    }

    if (firstUserId === secondUserId) {
      throw new HttpErrors.BadRequest(
        'Cannot create a conversation with yourself',
      );
    }

    const firstChatUserId =
      await this.messageRepository.resolveChatUserId(firstUserId);

    const secondChatUserId =
      await this.messageRepository.resolveChatUserId(secondUserId);

    
    const sortedIds = [firstChatUserId, secondChatUserId].sort();

    const channelId = createUuid(
      `direct:${sortedIds[0]}:${sortedIds[1]}`,
    );

    return {
      channelId,
      firstChatUserId,
      secondChatUserId,
    };
  }

  async sendMessage(
    senderId: number,
    receiverId: number,
    message: string,
  ): Promise<unknown> {
    if (!message?.trim()) {
      throw new HttpErrors.BadRequest('Message is required');
    }

    const channel = await this.getChannelDetails(senderId, receiverId);

    const receiverChatUserId = channel.secondChatUserId;

    const messageRecord = await this.messageRepository.create({
      body: message.trim(),
      channelId: channel.channelId,
      channelType: 'direct',
      toUserId: receiverChatUserId,
    });

    if (!messageRecord.id) {
      throw new HttpErrors.InternalServerError(
        'Message was created without an ID',
      );
    }

    await this.messageRecipientRepository.create({
      messageId: messageRecord.id,
      channelId: channel.channelId,
      recipientId: receiverChatUserId,
      isRead: false,
    });

    return messageRecord;
  }

  async getConversation(
    firstUserId: number,
    secondUserId: number,
  ): Promise<unknown[]> {
    const channel = await this.getChannelDetails(firstUserId, secondUserId);

    return this.messageRepository.find({
      where: {
        channelId: channel.channelId,
      },
      order: ['createdOn ASC'],
    });
  }


  async markAsRead(
    messageId: string,
    currentUserId: number,
  ): Promise<void> {
    if (!messageId?.trim()) {
      throw new HttpErrors.BadRequest('Message ID is required');
    }

    if (!Number.isSafeInteger(currentUserId) || currentUserId <= 0) {
      throw new HttpErrors.BadRequest('Invalid current user ID');
    }

    const currentChatUserId =
      await this.messageRepository.resolveChatUserId(currentUserId);

    const recipient = await this.messageRecipientRepository.findOne({
      where: {
        messageId,
        recipientId: currentChatUserId,
      },
    });

    if (!recipient?.id) {
      throw new HttpErrors.NotFound(
        'Message recipient record not found for this user',
      );
    }

    await this.messageRecipientRepository.updateById(recipient.id, {
      isRead: true,
    });
  }

    async getChatUserId(smartCartUserId: number): Promise<string> {
    return this.messageRepository.resolveChatUserId(
      smartCartUserId,
    );
  }

}
