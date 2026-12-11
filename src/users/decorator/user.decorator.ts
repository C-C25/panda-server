import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../../auth/const/auth.jwt.payload';

export const User = createParamDecorator(
  (data: keyof JwtPayload | undefined, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();

    const user = req.user as JwtPayload;

    if (!user) {
      throw new Error('@User()는 JWT guard와 함께 써야 합니다: req.user 없음.');
    }

    if (data) {
      return user[data];
    }

    return user;
  },
);
