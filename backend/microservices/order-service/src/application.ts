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
import {
  AuthorizationComponent,
  AuthorizationBindings,
} from 'loopback4-authorization';
import {MySequence} from './sequence';
import {OrderDataSource} from './datasources/order.datasource';
import {AuthServiceDataSource} from './datasources/auth-service.datasource';
import {AuthServiceProxyProvider} from './services/auth-service-proxy.provider';
import {ProductServiceDataSource} from './datasources/product-service.datasource';
import {ProductServiceproxyProvider} from './services/product-service-proxy.provider';
import {CartService} from './services/cart.service';
import {OrderService} from './services/order.service';
import {OrderItemService} from './services/order-item.service';
import {NotificationServiceDataSource} from './datasources/notification-service.datasource';
import {NotificationServiceproxyProvider} from './services/notification-service-proxy.provider';
export {ApplicationConfig};

export class OrderServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

    // OpenAPI Bearer Authentication
    this.api({
      openapi: '3.0.0',
      info: {
        title: 'SmartCart Order Service API',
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

    //Register Order service datasource
    this.dataSource(OrderDataSource);

    //Register REST AuthService datasource
    this.dataSource(AuthServiceDataSource);

    //Register REST ProductService datasource
    this.dataSource(ProductServiceDataSource);

    //Register REST NotificationService datasource
    this.dataSource(NotificationServiceDataSource);

    // Register Auth Service proxy provider
    this.bind('services.AuthServiceProxy').toProvider(AuthServiceProxyProvider);

    //Register ProductService proxy provider
    this.bind('services.ProductServiceProxy').toProvider(
      ProductServiceproxyProvider,
    );

    //Register NotificationService proxy provider
    this.bind('services.NotificationServiceProxy').toProvider(
      NotificationServiceproxyProvider,
    );

    // Setup Authorization
    this.bind(AuthorizationBindings.CONFIG).to({
      allowAlwaysPaths: ['/explorer'],
    });

    // Added Authorization Component
    this.component(AuthorizationComponent);

    //Register Services
    this.bind('services.CartService').toClass(CartService);
    this.bind('services.OrderService').toClass(OrderService);
    this.bind('services.OrderItemService').toClass(OrderItemService);

    // Set up the custom sequence
    this.sequence(MySequence);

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
