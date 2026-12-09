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

      // Allow API Explorer routes without authentication/authorization
      const isExplorerRoute =
        request.path === '/explorer' ||
        request.path.startsWith('/explorer/');

      // Internal stock endpoint exception
      const isInternalStockRoute =
        request.method === 'POST' &&
        request.path === '/products/internal/stock';

      if (!isExplorerRoute && !isInternalStockRoute) {
        const authorization = request.headers.authorization;

        // Explicitly reject requests without an Authorization token
        if (!authorization) {
          throw new HttpErrors.Unauthorized(
            'Authorization token is required',
          );
        }

        // Fetch user permissions from Authentication/Authorization Service
        const userPermissions =
          await this.authServiceProxy.getUserPermissions(authorization);

        const permissions = userPermissions.permissions;

        // Check endpoint permissions
        const isAccessAllowed = await this.checkAuthorisation(
          permissions,
          request,
        );

        if (!isAccessAllowed) {
          throw new HttpErrors.Forbidden(
            'You do not have permission to access this resource',
          );
        }
      }

      const args = await this.parseParams(request, route);

      const result = await this.invoke(route, args);

      this.send(response, result);
    } catch (error) {
      this.reject(context, error);
    }
  }
}