import {
  CurrentUser,
  Public,
} from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import type { PublicUser } from '../users/user.entity.js';
import { AuthCredentialsDto } from './dto/auth-credentials.dto.js';
import { SignInDto } from './dto/sign-in.dto.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() body: AuthCredentialsDto) {
    return this.auth.register(body.email, body.password);
  }

  @Public()
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  signIn(@Body() body: SignInDto) {
    return this.auth.signIn(body.email, body.password);
  }

  @Get('me')
  getCurrentUser(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }
}
