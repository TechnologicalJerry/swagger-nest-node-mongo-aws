import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('signup')
  async signup(
    @Body() signupDto: SignupDto,
    @Request() req: { headers?: { 'user-agent'?: string }; ip?: string },
  ) {
    return this.authService.signup(signupDto, {
      userAgent: req.headers?.['user-agent'],
      ip: req.ip,
    });
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  async login(
    @Request() req: {
      user: Omit<User, 'password'>;
      headers?: { 'user-agent'?: string };
      ip?: string;
    },
    @Body() _loginDto: LoginDto,
  ) {
    return this.authService.login(req.user, {
      userAgent: req.headers?.['user-agent'],
      ip: req.ip,
    });
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Request() req: { user: Omit<User, 'password'> & { sessionId?: string } },
  ) {
    return this.authService.logout(req.user.sessionId ?? '');
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  async getMySessions(
    @Request() req: { user: Omit<User, 'password'> & { id: string } },
  ) {
    return this.authService.getMySessions(req.user.id);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.newPassword);
  }
}
