import {
  PasswordHasher,
  TokenService,
} from '@nestjs/authentication';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { normalizeEmail } from '../~utils/normalize-email.js';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(email: string, password: string) {
    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.users.create(normalizeEmail(email), passwordHash);
    const token = await this.tokens.issue(user.id, { method: 'password' });

    return { user, ...token };
  }

  async signIn(email: string, password: string) {
    const credentials = await this.users.findCredentialsByEmail(normalizeEmail(email));
    const isValidPassword = await this.passwordHasher.verify(
      password,
      credentials?.passwordHash,
    );

    if (!credentials || !isValidPassword) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = await this.tokens.issue(credentials.user.id, {
      method: 'password',
    });

    return { user: credentials.user, ...token };
  }
}
