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
import {WishlistDataSource} from './datasources/wishlist.datasource';
import {ProductServiceDataSource} from './datasources/product-service.datasource';
import {ProductServiceProxyProvider} from './services/product-service-proxy.provider';
import {AuthServiceDataSource} from './datasources/auth-service.datasource';
import {AuthServiceProxyProvider} from './services/auth-service-proxy.provider';
import {WishlistService} from './services/wishlist.service';
import {WishlistRepository} from './repositories/wishlist.repository';
import {
  AuthorizationBindings,
  AuthorizationComponent,
} from 'loopback4-authorization';

export {ApplicationConfig};

export class WishlistServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);
    // Setup Authorization
    this.bind(AuthorizationBindings.CONFIG).to({
      allowAlwaysPaths: ['/explorer', '/ping'],
    });

    // Register Authorization Component
    this.component(AuthorizationComponent);

    // OpenAPI Bearer Authentication
    this.api({
      openapi: '3.0.0',
      info: {
        title: 'SmartCart Wishlist Service API',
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

    //Register wishlist Datasource file
    this.dataSource(WishlistDataSource);

    //Register product-service REST communication datasource
    this.bind('datasource.ProductService').toClass(ProductServiceDataSource);

    //Register authentication-authorization-service REST communication datasource
    this.dataSource(AuthServiceDataSource);

    //Register  ProductSeviceProxyProvider
    this.bind('services.ProductServiceProxy').toProvider(
      ProductServiceProxyProvider,
    );

    //Register AuthServiceProxyProvider
    this.bind('services.AuthServiceProxy').toProvider(AuthServiceProxyProvider);

    //Register WishlistService
    this.bind('services.WishlistService').toClass(WishlistService);

    //Register WishlistRepository
    this.bind('repository.WishlistRepository').toClass(WishlistRepository);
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
