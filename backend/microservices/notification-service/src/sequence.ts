import {inject} from '@loopback/core';
import {
  DefaultSequence,
  FindRoute,
  HttpErrors,
  InvokeMethod,
  ParseParams,
  Reject,
  RequestContext,
  Send,
  SequenceActions,
} from '@loopback/rest';
import {AuthorizeFn, AuthorizationBindings} from 'loopback4-authorization';

import {AuthServiceProxy} from './services/auth-service-proxy';

export class MySequence extends DefaultSequence {
  constructor(
    @inject(SequenceActions.FIND_ROUTE)
    protected findRoute: FindRoute,

    @inject(SequenceActions.PARSE_PARAMS)
    protected parseParams: ParseParams,

    @inject(SequenceActions.INVOKE_METHOD)
    protected invoke: InvokeMethod,

    @inject(SequenceActions.SEND)
    send: Send,

    @inject(SequenceActions.REJECT)
    reject: Reject,

    @inject('services.AuthServiceProxy')
    private authServiceProxy: AuthServiceProxy,

    @inject(AuthorizationBindings.AUTHORIZE_ACTION)
    protected checkAuthorisation: AuthorizeFn,
  ) {
    super(findRoute, parseParams, invoke, send, reject);
  }

  async handle(context: RequestContext): Promise<void> {
    try {
      const {request, response} = context;

      const route = this.findRoute(request);

      route.updateBindings(context);

   
      if (
        request.method === 'POST' &&
        request.path === '/notifications/internal'
      ) {
        const args = await this.parseParams(request, route);
        const result = await this.invoke(route, args);

        this.send(response, result);
        return;
      }

    
      const isExplorerRoute =
        request.path === '/explorer' ||
        request.path.startsWith('/explorer/');

      if (!isExplorerRoute) {
        const authorization = request.headers.authorization;

        
        if (!authorization) {
          throw new HttpErrors.Unauthorized(
            'Authorization token is required',
          );
        }

     
        const userPermissions =
          await this.authServiceProxy.getUserPermission(authorization);

        const permissions = userPermissions.permissions;

        console.log('Authorization Debug:', {
          method: request.method,
          path: request.path,
          permissions,
        });

        
        const isAccessAllowed = await this.checkAuthorisation(
          permissions,
          request,
        );

        if (!isAccessAllowed) {
          throw new HttpErrors.Forbidden(
            'You do not have permission to access this resource',
          );
        }

        console.log('Access Allowed:', isAccessAllowed);
      }

      const args = await this.parseParams(request, route);

      const result = await this.invoke(route, args);

      this.send(response, result);
    } catch (error) {
      this.reject(context, error);
    }
  }
}