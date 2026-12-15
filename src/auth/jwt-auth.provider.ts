import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository.js';
import type { PublicUser } from '../users/user.entity.js';

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<PublicUser> {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  protected validate(claims: JwtClaims): Promise<PublicUser | null> {
    return claims.sub ? this.users.findById(claims.sub) : Promise.resolve(null);
  }
}
