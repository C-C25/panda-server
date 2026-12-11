import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { Repository } from 'typeorm';
import { NOT_USER_ERROR_MESSAGE } from '../common/const/auth-messages';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findById(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
    });

    return user;
  }

  async getMe(id: number) {
    const user = await this.findById(id);

    if (!user) {
      // 토큰은 유효하지만 사용자가 없음(탈퇴 등) → 인증 주체가 없으므로 404가 아닌 401
      throw new UnauthorizedException(NOT_USER_ERROR_MESSAGE);
    }

    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      createdAt: user.createdAt,
    };
  }

  async createUser(user: Pick<UserEntity, 'email' | 'password' | 'nickname'>) {
    const existsByEmail = await this.userRepo.exists({
      where: { email: user.email },
    });

    if (existsByEmail) {
      throw new ConflictException('이미 사용중인 이메일 입니다.');
    }

    const existsByNickname = await this.userRepo.exists({
      where: { nickname: user.nickname },
    });

    if (existsByNickname) {
      throw new ConflictException('이미 사용중인 닉네임 입니다.');
    }

    const newUser = this.userRepo.create({
      email: user.email,
      nickname: user.nickname,
      password: user.password,
    });

    const saveUser = await this.userRepo.save(newUser);

    return saveUser;
  }

  async findByEmail(email: string) {
    return await this.userRepo.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });
  }
}
