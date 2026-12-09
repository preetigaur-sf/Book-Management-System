import { inject } from '@loopback/core';
import {createHash} from 'crypto';
import { MessageRepository } from '../repositories/message.repository';
import { MessageRecipientRepository } from '../repositories/message-recipient.repository';
import { HttpErrors } from '@loopback/rest';

const UUID_NAMESPACE = Buffer.from('6ba7b8109dad11d180b400c04fd430c8', 'hex');

function createUuid(name: string): string {
  const hash = createHash('sha1')
    .update(Buffer.concat([UUID_NAMESPACE, Buffer.from(name, 'utf8')]))
    .digest();
  hash[6] = (hash[6] & 0x0f) | 0x50; //represent version 5
  hash[8] = (hash[8] & 0x3f) | 0x80;  //represent variant bits.

  const hex = hash.subarray(0,16).toString('hex');

  return [
    hex.slice(0,8),
    hex.slice(8,12),
    hex.slice(12,16),
    hex.slice(16,20),
    hex.slice(20,32),
  ].join('-');
}

export class ChatService {
    constructor(
        @inject('repositories.MessageRepository')
        private readonly messageRepository:MessageRepository,

        @inject('repositories.MessageRecipientRepository')
        private readonly messageRecipientRepository:MessageRecipientRepository,
    ){}

    private async getChanneDetails(
        firstUserId:number,
        secondUserId:number,
    ){
        if(!Number.isSafeInteger(firstUserId) || !Number.isSafeInteger(secondUserId) || firstUserId <= 0 || secondUserId <= 0){
            throw new HttpErrors.BadRequest('Invalid user id');
        }

        //self-chat ko prevent karne ke liye

        if(firstUserId === secondUserId){
            throw new HttpErrors.BadRequest('cannot create conversation with yourself');
        }

        const firstChatUserId = await this.messageRepository.getOrCreateChatUserId(firstUserId);
        const secondChatUserId = await this.messageRepository.getOrCreateChatUserId(secondUserId);

        const sortedIds = [firstChatUserId,secondChatUserId].sort();

        const channelId = createUuid(`direct:${sortedIds[0]}:${sortedIds[1]},`);

        return {
            channelId,
            firstChatUserId,
            secondChatUserId,
        };
    }

    async sendMessage(senderId:number,receiverId:number,message:string){
        if(!message.trim()){
            throw new HttpErrors.BadRequest('Message is required');
        }
        const channel = await this.getChanneDetails(senderId,receiverId);
        const messageRecord = await this.messageRepository.create({
            body:message.trim(),
            channelId:channel.channelId,
            channelType:'direct',
            createdBy: channel.firstChatUserId,
            toUserId:channel.secondChatUserId,
        });
        if(!messageRecord.id){
            throw new HttpErrors.InternalServerError('Message was created without Id');
        }

       await this.messageRecipientRepository.create({
        messageId:messageRecord.id,
        channelId:channel.channelId,
        recipientId:channel.secondChatUserId,
        isRead:false,
       });
       return messageRecord;
    }

    async getConversation(firstUserId:number,secondUserId:number){
        const channel = await this.getChanneDetails(firstUserId,secondUserId);
        return this.messageRepository.find({
            where:{
                channelId:channel.channelId,
            },
           order: ['createdOn ASC'],
        });
    }

    async MarkAsRead(messageId:string,currentUserId:number):Promise<void>{
        if(!messageId.trim()){
            throw new HttpErrors.BadRequest('Message is required');
        }
        const currentChatUserId = await this.messageRepository.getOrCreateChatUserId(currentUserId);

        const recipient = await this.messageRecipientRepository.findOne({
            where:{
                messageId,
                recipientId:currentChatUserId,
            },
        });

        if(!recipient?.id){
            throw new HttpErrors.NotFound('Message recipient not found for this user');
        }
        await this.messageRecipientRepository.updateById(
            recipient.id,{
            isRead:true,
        });
    }

    async getChatUserId(smartCartUserId:number):Promise<string>{
        return this.messageRepository.getOrCreateChatUserId(smartCartUserId);
    }
}