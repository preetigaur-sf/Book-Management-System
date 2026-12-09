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
import {MySequence} from './sequence';
import {ChatDataSource} from './datasources/chat.datasource';
import {AuthServiceDataSource} from './datasources/auth-service.datasource';
import {AuthServiceProxyProvider} from './services/auth-service-proxy.provider';
import {MessageController} from './controllers/message.controller';
import {MessageRecipientController} from './controllers/message-recipient.controller';
import {MessageRepository} from './repositories/message.repository';
import {MessageRecipientRepository} from './repositories/message-recipient.repository';
import {ChatController} from './controllers/chat.controller';
import {
  AuthorizationBindings,
  AuthorizationComponent,
} from 'loopback4-authorization';
export {ApplicationConfig};
import {ChatService} from './services/chat.service';
import { UserServiceDataSource } from './datasources/user-service.datasource';
import { UserServiceProxyProvider } from './services/user-service-proxy.provider';

export class ChatServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

    // Set up the custom sequence
    this.sequence(MySequence);

    // Setup Authorization
    this.bind(AuthorizationBindings.CONFIG).to({
      allowAlwaysPaths: [],
    });

    // Register Authorization Component
    this.component(AuthorizationComponent);

    //Register Chat DataSource
    this.dataSource(ChatDataSource);

    //Register AuthService REST DataSource
    this.dataSource(AuthServiceDataSource);

    //Register UserService REST DataSource
    this.dataSource(UserServiceDataSource);

    //Register AuthServiceProxyProvider
    this.bind('services.AuthServiceProxy').toProvider(AuthServiceProxyProvider);

    //Register UserServiceProxyprovider
    this.bind('services.UserServiceProxy').toProvider(UserServiceProxyProvider);

    //Register ChatService
    this.bind('services.ChatService').toClass(ChatService);
    //Register Controller
    this.controller(MessageController);
    this.controller(MessageRecipientController);

    //Register Repository
    this.repository(MessageRepository);
    this.repository(MessageRecipientRepository);

    //Register Controller
    this.controller(ChatController);

    // OpenAPI Bearer Authentication
    this.api({
      openapi: '3.0.0',
      info: {
        title: 'SmartCart Chat Service API',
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
      security: [
        {
          HTTPBearer: [],
        },
      ],
    });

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
