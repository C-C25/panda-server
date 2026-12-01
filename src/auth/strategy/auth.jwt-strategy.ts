import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  ENV_JWT_ACCESS_SECRET_KEY,
  ENV_JWT_REFRESH_SECRET_KEY,
} from '../../common/const/env-keys-values';
import { JwtPayload } from '../const/auth.jwt.payload';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'access') {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow(ENV_JWT_ACCESS_SECRET_KEY),
    });
  }
  async validate(payload: JwtPayload) {
    if (payload.tokenType !== 'access') {
      throw new UnauthorizedException('문제가 생겼습니다.');
    }

    return {
      sub: payload.sub,
      type: payload.tokenType,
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
  async validate(payload: JwtPayload) {
    if (payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('올바른 토큰 이 아닙니다.');
    }

    return {
      sub: payload.sub,
      tokenType: payload.tokenType,
    };
  }
}
