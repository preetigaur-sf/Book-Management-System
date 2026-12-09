import {inject} from '@loopback/core';
import {MessageRecipientRepository} from '../repositories/message-recipient.repository';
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
import {MessageRecipient} from '../models/message-recipient.model';
import {Count, CountSchema, Filter, Where} from '@loopback/repository';

export class MessageRecipientController {
  constructor(
    @inject('repositories.MessageRecipientRepository')
    private messageRecipientRepository: MessageRecipientRepository,
  ) {}

  @authorize({permissions: ['chat:CreateMessageRecipient']})
  @post('/message-recipients')
  @response(200, {
    description: 'Message Recipient Created Successfully',
    content: {
      'application/json': {
        schema: getModelSchemaRef(MessageRecipient),
      },
    },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(MessageRecipient, {
            title: 'NewMessageRecipient',
            exclude: ['id'],
          }),
        },
      },
    })
    messageRecipient: Omit<MessageRecipient, 'id'>,
  ): Promise<MessageRecipient> {
    return this.messageRecipientRepository.create(messageRecipient);
  }

  @authorize({permissions: ['chat:ViewMessageRecipient']})
  @get('/message-recipients')
  @response(200, {
    description: 'List of Message Recipients',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(MessageRecipient),
        },
      },
    },
  })
  async find(
    @param.filter(MessageRecipient) filter?: Filter<MessageRecipient>,
  ): Promise<MessageRecipient[]> {
    return this.messageRecipientRepository.find(filter);
  }

  @authorize({permissions: ['chat:ViewMessageRecipient']})
  @get('/message-recipients/count')
  @response(200, {
    description: 'Messagse-Recipients count',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async count(
    @param.where(MessageRecipient) where?: Where<MessageRecipient>,
  ): Promise<Count> {
    return this.messageRecipientRepository.count(where);
  }

  @authorize({permissions: ['chat:ViewMessageRecipient']})
  @get('/message-recipients/{id}')
  @response(200, {
    description: 'Message Recipient Details',
    content: {
      'application/json': {
        schema: getModelSchemaRef(MessageRecipient),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(MessageRecipient, {exclude: 'where'})
    filter?: Filter<MessageRecipient>,
  ): Promise<MessageRecipient> {
    return this.messageRecipientRepository.findById(id, filter);
  }

  @authorize({permissions: ['chat:UpdateMessageRecipient']})
  @patch('/message-recipients')
  @response(204, {
    description: 'Message Recipients Updated Successfully',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async updateAll(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(MessageRecipient, {
            partial: true,
          }),
        },
      },
    })
    messageRecipient: Partial<MessageRecipient>,
    @param.where(MessageRecipient) where?: Where<MessageRecipient>,
  ): Promise<Count> {
    return this.messageRecipientRepository.updateAll(messageRecipient, where);
  }

  @authorize({permissions: ['chat:UpdateMessageRecipient']})
  @patch('/message-recipients/{id}')
  @response(204, {
    description: 'Message recipient updated successfully',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(MessageRecipient, {
            partial: true,
            exclude: ['id'],
          }),
        },
      },
    })
    messageRecipient: Partial<MessageRecipient>,
  ): Promise<void> {
    await this.messageRecipientRepository.updateById(id, messageRecipient);
  }

  @authorize({permissions: ['chat:UpdateMessageRecipient']})
  @put('/message-recipients\{id}')
  @response(204, {
    description: 'Message Recipients Replaced Successfully',
  })
  async replacedById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(MessageRecipient, {
            exclude: ['id'],
          }),
        },
      },
    })
    messageRecipient: MessageRecipient,
  ): Promise<void> {
    await this.messageRecipientRepository.replaceById(id, messageRecipient);
  }

   @authorize({permissions: ['chat:DeleteMessageRecipient']})
   @del('/message-recipients/{id}')
   @response(204,{
    description:'message recipient deleted successfully',
   })

   async deletedById(@param.path.string('id') id:string,):Promise<void>{
    await this.messageRecipientRepository.deleteById(id);
   }
}
