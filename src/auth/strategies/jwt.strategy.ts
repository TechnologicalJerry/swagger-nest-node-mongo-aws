import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { JWT_SECRET } from '../constants';
import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';

export type JwtPayload = { sub: string; email: string; sessionId?: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  async validate(payload: JwtPayload): Promise<Omit<User, 'password'> & { sessionId?: string }> {
    const user = await this.usersService.findOne(payload.sub);
    const { password: _, ...result } = user;
    return { ...result, sessionId: payload.sessionId };
  }
}
