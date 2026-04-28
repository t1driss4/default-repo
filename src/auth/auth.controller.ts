import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtGuard } from './guards/jwt.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { GetUser } from './decorators/get-user.decorator';
import { Role } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Create a new account and return access + refresh tokens */
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: 3_600_000 } })
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto);
  }

  /** Authenticate and return access + refresh tokens */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /**
   * Rotate tokens — requires a valid refresh token in the
   * Authorization: Bearer <refreshToken> header.
   */
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(
    @GetUser('id') userId: string,
    @GetUser('email') email: string,
    @GetUser('role') role: Role,
  ) {
    return this.authService.refresh(userId, email, role);
  }

  /** Invalidate the stored refresh token (requires valid access token) */
  @UseGuards(JwtGuard)
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@GetUser('id') userId: string) {
    return this.authService.logout(userId);
  }

  /** Stub — triggers a password-reset email in a real implementation */
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.email);
  }

  /** Return the authenticated user's profile (id, email, role) */
  @UseGuards(JwtGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  me(
    @GetUser('id') id: string,
    @GetUser('email') email: string,
    @GetUser('role') role: Role,
  ) {
    return { success: true, data: { id, email, role } };
  }
}
