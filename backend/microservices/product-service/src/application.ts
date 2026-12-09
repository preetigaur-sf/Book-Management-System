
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
import {ProductDataSource} from './datasources/product.datasource';
import {BrandService} from './services/brand.service';
import {CategoryService} from './services/category.service';
import {ProductService} from './services/product.service';
import {ProductReviewService} from './services/product-review.service';
export {ApplicationConfig};
import {AuthServiceDataSource} from './datasources/auth-service.datasource';
import { UserServiceDataSource } from './datasources/user-service.datasource';
import { AuthServiceProxyprovider } from './services/auth-service-proxy.provider';
import {
  AuthorizationBindings,
  AuthorizationComponent,
} from 'loopback4-authorization';
import { UserServiceProxyprovider } from './services/user-service-proxy.provider';

export class ProductServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

    // Setup Authorization
    this.bind(AuthorizationBindings.CONFIG).to({
    allowAlwaysPaths: ['/explorer', '/ping'],
    });

   // added Authorization Component
   this.component(AuthorizationComponent);

   // OpenAPI Bearer Authentication
    this.api({
      openapi: '3.0.0',
      info: {
        title: 'SmartCart Product Service API',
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

    // Register Product PostgreSQL datasource
    this.dataSource(ProductDataSource);
    // Register Authentication/Authorization Service REST datasource
    this.dataSource(AuthServiceDataSource);

    //Register UserService REST datasource
    this.dataSource(UserServiceDataSource);
    // Set up the custom sequence
    this.sequence(MySequence);

    // Set up default home page
    this.static('/', path.join(__dirname, '../public'));

    //  @loopback/rest-explorer configuration here
    this.configure(RestExplorerBindings.COMPONENT).to({
      path: '/explorer',
    });
    this.component(RestExplorerComponent);

    // Register Services
   this.bind('services.BrandService').toClass(BrandService);
   this.bind('services.CategoryService').toClass(CategoryService);
   this.bind('services.ProductService').toClass(ProductService);
   this.bind('services.ProductReviewService').toClass(ProductReviewService);
 
   //Register AuthServiceProxy Provider 
    this.bind('services.AuthServiceProxy').toProvider(AuthServiceProxyprovider,);

    //Register UserServiceProxy Provider
    this.bind('services.UserServiceProxy').toProvider(UserServiceProxyprovider);

    this.projectRoot = __dirname;

    //@loopback/boot Booter Conventions here
    this.bootOptions = {
      controllers: {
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
