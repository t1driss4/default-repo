import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';

function makeContext(userRole: Role | undefined, handler = {}, cls = {}): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => cls,
    switchToHttp: () => ({
      getRequest: () => ({ user: userRole !== undefined ? { role: userRole } : undefined }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('denies access when no @Roles decorator is set', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    const ctx = makeContext(Role.ADMIN);
    expect(guard.canActivate(ctx)).toBe(false);
  });

  it('allows access when user role matches a required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    const ctx = makeContext(Role.ADMIN);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('denies access when user role does not match any required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN, Role.FORMATEUR]);
    const ctx = makeContext(Role.APPRENANT);
    expect(guard.canActivate(ctx)).toBe(false);
  });

  it('allows access when user has one of multiple required roles', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN, Role.FORMATEUR]);
    const ctx = makeContext(Role.FORMATEUR);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('denies access when user object is missing', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    const ctx = makeContext(undefined);
    expect(guard.canActivate(ctx)).toBe(false);
  });

  it('passes ROLES_KEY and handler+class to reflector', () => {
    const handler = {};
    const cls = {};
    const spy = jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    const ctx = makeContext(Role.ADMIN, handler, cls);
    guard.canActivate(ctx);
    expect(spy).toHaveBeenCalledWith(ROLES_KEY, [handler, cls]);
  });
});
