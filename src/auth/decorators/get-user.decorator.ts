import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

/** Extract a field (or the whole user object) from the JWT-validated request. */
export const GetUser = createParamDecorator(
  (field: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const user = request.user as Record<string, unknown>;
    return field ? user?.[field] : user;
  },
);
