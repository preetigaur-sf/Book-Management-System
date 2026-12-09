import { inject } from '@loopback/core';
import {AuthenticationDataSource} from '../datasources/authentication.datasource';
import {Role, RoleRelations} from '../models/role.model';
import { DefaultCrudRepository } from '@loopback/repository';


export class RoleRepository extends DefaultCrudRepository<
  Role,
  typeof Role.prototype.id,
  RoleRelations
> {

  constructor(
    @inject('datasources.Authentication')
    dataSource: AuthenticationDataSource,

  ) {
    super(Role, dataSource);

  }
}