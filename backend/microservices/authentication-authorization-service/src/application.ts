import {BootMixin} from '@loopback/boot';
import {ApplicationConfig} from '@loopback/core';
import {
  RestExplorerBindings,
  RestExplorerComponent,
} from '@loopback/rest-explorer';
import {RepositoryMixin} from '@loopback/repository';
import {RestApplication} from '@loopback/rest';
import {ServiceMixin} from '@loopback/service-proxy';
import path from 'path';
import {AuthenticationDataSource} from './datasources/authentication.datasource';
import {RedisDataSource} from './datasources/redis.datasource';
import {UserServiceDataSource} from './datasources/user-service.datasource';
import {UserServiceProxyProvider} from './services/user-service-proxy.provider';
import {AuthService} from './services/auth.service';
import {JwtService} from './services/jwt.service';
import {RefreshTokenRepository} from '@sourceloop/authentication-service';
import {RefreshTokenService} from './services/refresh-token.service';
import {RevokedTokenRepository} from '@sourceloop/core';
import {AuthSequence} from './sequence';
import {
  AuthenticationBindings,
  AuthenticationComponent,
  Strategies,
} from 'loopback4-authentication';

import {BearerTokenVerifierProvider} from './authentication/bearer-token-verifier.provider';

import {
  AuthorizationBindings,
  AuthorizationComponent,
} from 'loopback4-authorization';

export {ApplicationConfig};

export class AuthenticationAuthorizationServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

    // added OpenAPI Bearer Authentication
    this.api({
      openapi: '3.0.0',
      info: {
        title: 'SmartCart Authentication/ Authorization API',
        version: '1.0.0',
      },
      paths: {},
      components: {
        securitySchemes: {
          HTTPBearer: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    });

    //setup datasource
    this.dataSource(
      AuthenticationDataSource,
      AuthenticationDataSource.dataSourceName,
    );

    //setup redis datasource
    this.dataSource(RedisDataSource, 'AuthCache');

    // setup REST datasource for communication with User Service
    this.dataSource(
      UserServiceDataSource,
      UserServiceDataSource.dataSourceName,
    );

    //add user service rest proxy provider
    this.bind('services.UserService').toProvider(UserServiceProxyProvider);

    // add authentication service for user login
    this.bind('services.AuthService').toClass(AuthService);

    //JWT service for access token ko generate and verify karne ke liye
    this.bind('services.JwtService').toClass(JwtService);

    // add SourceLoop RefreshTokenRepository
    this.bind('repositories.RefreshTokenRepository').toClass(
      RefreshTokenRepository,
    );

    //add refresh token service
    this.bind('services.RefreshTokenService').toClass(RefreshTokenService);

    // add SourceLoop RevokedTokenRepository
    this.bind('repositories.RevokedTokenRepository').toClass(
      RevokedTokenRepository,
    );

    // setup SourceLoop Authentication
    this.bind(AuthenticationBindings.CONFIG).to({
      useUserAuthenticationMiddleware: false,
    });

    // added SourceLoop Authentication Component
    this.component(AuthenticationComponent);

    // setup SourceLoop Authorization
    this.bind(AuthorizationBindings.CONFIG).to({
    allowAlwaysPaths: ['/explorer', '/auth/me/permissions'],
    });

    // added SourceLoop Authorization Component
    this.component(AuthorizationComponent);

    // added custom Bearer Token Verifier
    this.bind(Strategies.Passport.BEARER_TOKEN_VERIFIER).toProvider(
      BearerTokenVerifierProvider,
    );

    // Set up the custom sequence
    this.sequence(AuthSequence);

    // Set up default home page
    this.static('/', path.join(__dirname, '../public'));

    // Customize @loopback/rest-explorer configuration here
    this.configure(RestExplorerBindings.COMPONENT).to({
      path: '/explorer',
    });
    this.component(RestExplorerComponent);

    this.projectRoot = __dirname;
    // Customize @loopback/boot Booter Conventions here
    this.bootOptions = {
      controllers: {
        // Customize ControllerBooter Conventions here
        dirs: ['controllers'],
        extensions: ['.controller.js'],
        nested: true,
      },
      repositories: {
        dirs: ['repositories'],
        extensions: ['.repository.js'],
        nested: true,
      },
    };
  }
}
