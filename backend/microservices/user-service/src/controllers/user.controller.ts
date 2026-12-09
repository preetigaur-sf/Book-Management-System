
import {inject} from '@loopback/core';
import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  repository,
  Where,
} from '@loopback/repository';
import {
  post,
  param,
  get,
  getModelSchemaRef,
  patch,
  put,
  del,
  requestBody,
  response,
} from '@loopback/rest';

import {authenticate, STRATEGY} from 'loopback4-authentication';
import {authorize} from 'loopback4-authorization';

import {User} from '../models/user.model';
import {UserRepository} from '../repositories/user.repository';
import { UserService } from '../services/user.service'; 
import { Permissions } from '../authorization/permissions';

export class UserController {
  constructor(
    @repository(UserRepository)
    public userRepository: UserRepository,

    @inject('services.UserService')
    public userService: UserService,
  ) {}

  
  @post('/users')
  @response(200, {
    description: 'User created successfully',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            id: {type: 'number'},
            first_name: {type: 'string'},
            last_name: {type: 'string'},
            email: {type: 'string'},
            role_id: {type: 'number'},
            permissions: {
              type: 'array',
              items: {type: 'string'},
            },
            created_at: {type: 'string', format: 'date-time'},
            updated_at: {type: 'string', format: 'date-time'},
          },
        },
      },
    },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(User, {
            title: 'NewUser',
            exclude: ['id','role_id'],
          }),
        },
      },
    })
    user: Omit<User, 'id'>,
  ): Promise<object> {
    const createdUser = await this.userService.registerUser(user as User);

    const {password, ...safeUser} = createdUser;

    return safeUser;
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.ReadUser],
  })
  @get('/users/count')
  @response(200, {
    description: 'User model count',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async count(@param.where(User) where?: Where<User>): Promise<Count> {
    return this.userRepository.count(where);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.ReadUser],
  })
  @get('/users')
  @response(200, {
    description: 'Array of User model instances without passwords',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(User, {
            exclude: ['password'],
            includeRelations: true,
          }),
        },
      },
    },
  })
  async find(@param.filter(User) filter?: Filter<User>): Promise<object[]> {
    const users = await this.userRepository.find(filter);

    return users.map(({password, ...safeUser}) => safeUser);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.UpdateUser],
  })
  @patch('/users')
  @response(200, {
    description: 'User PATCH success count',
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
          schema: getModelSchemaRef(User, {
            partial: true,
          }),
        },
      },
    })
    user: User,
    @param.where(User) where?: Where<User>,
  ): Promise<Count> {
    return this.userRepository.updateAll(user, where);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.ReadUser],
  })
  @get('/users/{id}')
  @response(200, {
    description: 'User model instance without password',
    content: {
      'application/json': {
        schema: getModelSchemaRef(User, {
          exclude: ['password'],
          includeRelations: true,
        }),
      },
    },
  })
  async findById(
    @param.path.number('id') id: number,
    @param.filter(User, {
      exclude: 'where',
    })
    filter?: FilterExcludingWhere<User>,
  ): Promise<object> {
    const user = await this.userRepository.findById(id, filter);
    const {password, ...safeUser} = user;
    return safeUser;
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.UpdateUser],
  })
  @patch('/users/{id}')
  @response(204, {
    description: 'User PATCH success',
  })
  async updateById(
    @param.path.number('id') id: number,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(User, {
            partial: true,
          }),
        },
      },
    })
    user: User,
  ): Promise<void> {
    await this.userRepository.updateById(id, user);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.UpdateUser],
  })
  @put('/users/{id}')
  @response(204, {
    description: 'User PUT success',
  })
  async replaceById(
    @param.path.number('id') id: number,
    @requestBody() user: User,
  ): Promise<void> {
    await this.userRepository.replaceById(id, user);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({
    permissions: [Permissions.DeleteUser],
  })
  @del('/users/{id}')
  @response(204, {
    description: 'User DELETE success',
  })
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.userRepository.deleteById(id);
  }


  @get('/users/by-email/{email}')
  @response(200,{
    description:'User details for authentication',
    content:{
      'application/json':{
        schema:getModelSchemaRef(User,{
          includeRelations:true,
        }),
      },
    },
  })
  async findUserByEmail(@param.path.string('email') email:string,):Promise<User>{
    return this.userService.findUserByEmail(email);
  }
}
