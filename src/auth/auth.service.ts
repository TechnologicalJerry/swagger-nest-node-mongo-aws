import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/roles.enum';
import { SessionsService } from '../sessions/sessions.service';
import { SignupDto } from './dto/signup.dto';
import { JWT_EXPIRES_IN, RESET_TOKEN_EXPIRY_MS } from './constants';
import type { JwtPayload } from './strategies/jwt.strategy';

export interface SessionContext {
  userAgent?: string;
  ip?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private sessionsService: SessionsService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.password);
    return ok ? user : null;
  }

  async signup(
    signupDto: SignupDto,
    ctx?: SessionContext,
  ): Promise<{ user: Omit<User, 'password'>; access_token: string }> {
    if (signupDto.password !== signupDto.confirmPassword) {
      throw new BadRequestException('password and confirmPassword do not match');
    }
    const hash = await bcrypt.hash(signupDto.password, 10);
    const user = await this.usersService.create({
      firstName: signupDto.firstName,
      lastName: signupDto.lastName,
      userName: signupDto.userName,
      email: signupDto.email,
      password: hash,
      role: UserRole.User,
      phone: signupDto.phone,
      gender: signupDto.gender,
      dob: signupDto.dob,
    });
    const session = await this.sessionsService.create({
      userId: user.id,
      userAgent: ctx?.userAgent,
      ip: ctx?.ip,
    });
    const payload: JwtPayload = { sub: user.id, email: user.email, sessionId: session.id };
    const access_token = this.jwtService.sign(payload as object, { expiresIn: JWT_EXPIRES_IN });
    const { password: _, ...safe } = user;
    return { user: safe, access_token };
  }

  async login(
    user: Omit<User, 'password'>,
    ctx?: SessionContext,
  ): Promise<{ user: Omit<User, 'password'>; access_token: string }> {
    const session = await this.sessionsService.create({
      userId: user.id,
      userAgent: ctx?.userAgent,
      ip: ctx?.ip,
    });
    const payload: JwtPayload = { sub: user.id, email: user.email, sessionId: session.id };
    const access_token = this.jwtService.sign(payload as object, { expiresIn: JWT_EXPIRES_IN });
    return { user, access_token };
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return { message: 'If this email exists, a reset link would be sent.' };
    }
    const token = randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);
    await this.usersService.update(user.id, { resetToken: token, resetTokenExpiry: expiry });
    return { message: 'If this email exists, a reset link would be sent.' };
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.usersService.findByResetToken(token);
    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }
    const hash = await bcrypt.hash(newPassword, 10);
    await this.usersService.update(user.id, {
      password: hash,
      resetToken: null,
      resetTokenExpiry: null,
    });
    return { message: 'Password has been reset successfully.' };
  }

  async logout(sessionId: string): Promise<{ message: string }> {
    if (sessionId) {
      await this.sessionsService.markLoggedOut(sessionId);
    }
    return { message: 'Logged out successfully.' };
  }

  async getMySessions(userId: string, limit = 20) {
    return this.sessionsService.findByUserId(userId, { limit, activeOnly: false });
  }
}
