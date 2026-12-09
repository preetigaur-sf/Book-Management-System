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
import {
  AuthorizeFn,
  AuthorizationBindings,
} from 'loopback4-authorization';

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

      // Public routes: Swagger Explorer and Ping
      const isPublicPath =
        request.path === '/explorer' ||
        request.path.startsWith('/explorer/') ||
        request.path === '/ping';

      if (isPublicPath) {
        const args = await this.parseParams(request, route);
        const result = await this.invoke(route, args);

        this.send(response, result);
        return;
      }

      // Authentication: Token is mandatory for all other routes
      const authorization = request.headers.authorization;

      if (!authorization) {
        throw new HttpErrors.Unauthorized(
          'Authorization token is required',
        );
      }

      // Fetch user permissions from Authentication/Authorization Service
      const userPermissions =
        await this.authServiceProxy.getUserPermissions(authorization);

      const permissions = userPermissions.permissions;

      // Authorization: Check required permission
      const isAccessAllowed = await this.checkAuthorisation(
        permissions,
        request,
      );

      if (!isAccessAllowed) {
        throw new HttpErrors.Forbidden(
          'You do not have permission to access this resource',
        );
      }

      const args = await this.parseParams(request, route);
      const result = await this.invoke(route, args);

      this.send(response, result);
    } catch (error) {
      this.reject(context, error);
    }
  }
}