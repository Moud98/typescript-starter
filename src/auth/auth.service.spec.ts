import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { UsersRepository } from '../users/users.repository.js';
import type { PublicUser } from '../users/user.entity.js';

describe('AuthService', () => {
  const user: PublicUser = {
    id: 'user-id',
    email: 'person@example.com',
    createdAt: new Date('2026-01-01T00:00:00Z'),
  };
  const users = {
    create: vi.fn<UsersRepository['create']>(),
    findCredentialsByEmail: vi.fn<UsersRepository['findCredentialsByEmail']>(),
  };
  const passwordHasher = {
    hash: vi.fn<PasswordHasher['hash']>(),
    verify: vi.fn<PasswordHasher['verify']>(),
  };
  const tokens = {
    issue: vi.fn<TokenService['issue']>(),
  };

  let authService: AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepository, useValue: users },
        { provide: PasswordHasher, useValue: passwordHasher },
        { provide: TokenService, useValue: tokens },
      ],
    }).compile();

    authService = module.get(AuthService);
  });

  it('hashes the password and normalizes email before registering', async () => {
    passwordHasher.hash.mockResolvedValue('stored-hash');
    users.create.mockResolvedValue(user);
    tokens.issue.mockResolvedValue({ accessToken: 'access-token' });

    await expect(
      authService.register(' Person@Example.com ', 'long-enough-password'),
    ).resolves.toEqual({
      user,
      accessToken: 'access-token',
    });

    expect(users.create).toHaveBeenCalledWith(
      'person@example.com',
      'stored-hash',
    );
    expect(tokens.issue).toHaveBeenCalledWith('user-id', {
      method: 'password',
    });
  });

  it('checks a dummy password hash for an unknown email', async () => {
    users.findCredentialsByEmail.mockResolvedValue(null);
    passwordHasher.verify.mockResolvedValue(false);

    await expect(
      authService.signIn(' Person@Example.com ', 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(users.findCredentialsByEmail).toHaveBeenCalledWith(
      'person@example.com',
    );
    expect(passwordHasher.verify).toHaveBeenCalledWith(
      'wrong-password',
      undefined,
    );
  });
});
