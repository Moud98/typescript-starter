import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isPostgresUniqueViolation } from '../~utils/postgres-errors.js';
import { User, type PublicUser } from './user.entity.js';

export interface UserCredentials {
  user: PublicUser;
  passwordHash: string;
}

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async create(email: string, passwordHash: string): Promise<PublicUser> {
    try {
      const user = await this.users.save(this.users.create({ email, passwordHash }));
      return this.toPublicUser(user);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException('Email is already registered');
      }

      throw error;
    }
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();

    return user
      ? { user: this.toPublicUser(user), passwordHash: user.passwordHash }
      : null;
  }

  async findById(id: string): Promise<PublicUser | null> {
    const user = await this.users.findOne({
      select: { id: true, email: true, createdAt: true },
      where: { id },
    });

    return user ? this.toPublicUser(user) : null;
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    };
  }
}
