import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  ENV_JWT_ACCESS_SECRET_KEY,
  ENV_JWT_REFRESH_SECRET_KEY,
} from '../../common/const/env-keys-values';
import { JwtPayload } from '../const/auth.jwt.payload';
import { TOKEN_INVALID_MESSAGE } from '../../common/const/auth-messages';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'access') {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow(ENV_JWT_ACCESS_SECRET_KEY),
    });
  }
  validate(payload: JwtPayload) {
    // 어느 검사에서 실패 했는지 드러나지 않게 같은 메시지로 거절
    if (payload.tokenType !== 'access' || typeof payload.sub !== 'number') {
      throw new UnauthorizedException(TOKEN_INVALID_MESSAGE);
    }

    return {
      sub: payload.sub,
      tokenType: payload.tokenType,
    };
  }
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'refresh') {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow(ENV_JWT_REFRESH_SECRET_KEY),
    });
  }
  validate(payload: JwtPayload) {
    // 어느 검사에서 실패 했는지 드러나지 않게 같은 메시지로 거절
    if (payload.tokenType !== 'refresh' || typeof payload.sub !== 'number') {
      throw new UnauthorizedException(TOKEN_INVALID_MESSAGE);
    }

    return {
      sub: payload.sub,
      tokenType: payload.tokenType,
    };
  }
}
