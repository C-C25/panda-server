import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  SESSION_EXPIRED_MESSAGE,
  TOKEN_ERROR_MESSAGE,
  TOKEN_EXPIRED_MESSAGE,
  TOKEN_INVALID_MESSAGE,
} from '../../common/const/auth-messages';
import { JsonWebTokenError, TokenExpiredError } from '@nestjs/jwt';

@Injectable()
export class AccessTokenGuard extends AuthGuard('access') {
  handleRequest<TUser = any>(err: any, user: any, info: any): TUser {
    if (err) throw err;

    if (info instanceof TokenExpiredError) {
      throw new UnauthorizedException(TOKEN_EXPIRED_MESSAGE);
    }

    if (info instanceof JsonWebTokenError) {
      throw new UnauthorizedException(TOKEN_ERROR_MESSAGE);
    }

    if (!user) {
      throw new UnauthorizedException(TOKEN_INVALID_MESSAGE);
    }

    return user;
  }
}

@Injectable()
export class RefreshTokenGuard extends AuthGuard('refresh') {
  handleRequest<TUser = any>(err: any, user: any, info: any): TUser {
    if (err) throw err;

    if (info instanceof TokenExpiredError) {
      throw new UnauthorizedException(SESSION_EXPIRED_MESSAGE);
    }

    if (info instanceof JsonWebTokenError) {
      throw new UnauthorizedException(TOKEN_ERROR_MESSAGE);
    }

    if (!user) {
      throw new UnauthorizedException(TOKEN_INVALID_MESSAGE);
    }

    return user;
  }
}
