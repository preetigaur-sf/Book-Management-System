import { Provider, inject } from "@loopback/core";
import { AuthServiceDataSource } from "../datasources/auth-service.datasource";
import { AuthServiceProxy } from "./auth-service-proxy";
import { getService } from "@loopback/service-proxy";

export class AuthServiceProxyProvider implements Provider<AuthServiceProxy>{
    constructor(
        @inject('datasources.AuthService')
        private datasource:AuthServiceDataSource,
    ){}

    value():Promise<AuthServiceProxy>{
        return getService<AuthServiceProxy>(this.datasource);
    }
}