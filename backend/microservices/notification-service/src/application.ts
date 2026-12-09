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
import { NotificationDataSource } from './datasources/notification.datasource';
import {AuthServiceDataSource} from './datasources/auth-service.datasource';
import {AuthServiceProxyProvider} from './services/auth-service-proxy.provider';
import {
  AuthorizationBindings,
  AuthorizationComponent,
} from 'loopback4-authorization';
import { NotificationService } from './services/notification.service';
export {ApplicationConfig};

export class NotificationServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

     // OpenAPI Bearer Authentication
    this.api({
      openapi: '3.0.0',
      info: {
        title: 'SmartCart Notification Service API',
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


    // Set up the custom sequence
    this.sequence(MySequence);

    // Authorization configuration
    this.bind(AuthorizationBindings.CONFIG).to({
    allowAlwaysPaths: ['/explorer', '/ping','notifications/internal'],
    });

    // Register Authorization Component
    this.component(AuthorizationComponent);

    //Register notification-service datasource
    this.dataSource(NotificationDataSource);

    //Register Authentication-authorization-service REST 
    this.dataSource(AuthServiceDataSource);

    //Register Authservice Provider
    this.bind('services.AuthServiceProxy').toProvider(AuthServiceProxyProvider);

    //Register Notification Service
    this.bind('services.NotificationService').toClass(NotificationService);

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
