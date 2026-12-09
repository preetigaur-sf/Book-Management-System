import { inject, Provider } from "@loopback/core";
import { ProductServiceProxy } from "./product-service-proxy";
import { ProductServiceDataSource } from "../datasources/product-service.datasource";
import { getService } from "@loopback/service-proxy";

export class ProductServiceProxyProvider implements Provider<ProductServiceProxy>{
    constructor(
        @inject('datasource.ProductService')
        private datasource:ProductServiceDataSource
    ){}

    value():Promise<ProductServiceProxy>{
        return getService<ProductServiceProxy>(this.datasource);
    }
}