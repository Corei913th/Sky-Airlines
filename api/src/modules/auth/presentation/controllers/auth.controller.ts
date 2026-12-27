import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { UserRole } from '@prisma/client';
import type { Request, Response } from 'express';
import { ENV } from '@/config/env';
import { NodeEnvironment } from '@/config/node-environment';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import type { AuthUser } from '@/modules/shared/auth-user';
import { Public } from '@/modules/shared/decorators/public.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import type { User } from '@/modules/users/domain/entities/user.entity';
import { UserService } from '@/modules/users/application/services/user.service';
import { invalidCredentials } from '../../application/services/auth.service';
import { AccountService } from '../../application/services/account.service';
import { PasswordLinkService } from '../../application/services/password-link.service';
import { SessionService } from '../../application/services/session.service';
import type { Tokens } from '../../application/tokens';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  registerSchema,
  setPasswordSchema,
  updateProfileSchema,
} from '../dto/auth.schema';
import type {
  ChangePasswordDto,
  ForgotPasswordDto,
  RegisterDto,
  SetPasswordDto,
  UpdateProfileDto,
} from '../dto/auth.schema';
import { AccountThrottlerGuard } from '../guards/account-throttler.guard';
import { LocalAuthGuard } from '../guards/local-auth.guard';

const REFRESH_COOKIE = 'refresh_token';
const strict = { default: { limit: 5, ttl: 60_000 } };
// Every page load refreshes, and many users can share one IP; the token is too long to guess.
const frequent = { default: { limit: 60, ttl: 60_000 } };
const LINK_SENT = 'Si cette adresse existe, un lien de vérification va vous être envoyé.';

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    private readonly links: PasswordLinkService,
    private readonly sessions: SessionService,
    private readonly userService: UserService,
    private readonly account: AccountService,
  ) {}

  @Public()
  @Throttle(strict)
  @Post('register')
  @HttpCode(HttpStatus.ACCEPTED)
  async register(@Body(new ZodValidationPipe(registerSchema)) dto: RegisterDto) {
    await this.links.request(dto.email, { firstName: dto.firstName, lastName: dto.lastName });
    return ApiResponse.success(undefined, LINK_SENT);
  }

  @Public()
  @Throttle(strict)
  @Post('forgot-password')
  @HttpCode(HttpStatus.ACCEPTED)
  async forgotPassword(@Body(new ZodValidationPipe(forgotPasswordSchema)) dto: ForgotPasswordDto) {
    await this.links.request(dto.email);
    return ApiResponse.success(undefined, LINK_SENT);
  }

  @Public()
  @Throttle(strict)
  @Post('set-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setPassword(@Body(new ZodValidationPipe(setPasswordSchema)) dto: SetPasswordDto) {
    await this.links.complete(dto.token, dto.password);
  }

  @Public()
  @Throttle(strict)
  @UseGuards(AccountThrottlerGuard, LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Req() req: Request & { user: User }, @Res({ passthrough: true }) res: Response) {
    if (req.user.role !== UserRole.CLIENT) throw invalidCredentials();
    return this.signIn(req, res);
  }

  @Public()
  @Throttle(strict)
  @UseGuards(AccountThrottlerGuard, LocalAuthGuard)
  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  async adminLogin(
    @Req() req: Request & { user: User },
    @Res({ passthrough: true }) res: Response,
  ) {
    if (req.user.role === UserRole.CLIENT) throw invalidCredentials();
    return this.signIn(req, res);
  }

  private async signIn(req: Request & { user: User }, res: Response) {
    const tokens = await this.sessions.open(req.user, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return this.respond(res, tokens);
  }

  @Public()
  @Throttle(frequent)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = this.refreshCookie(req);
    if (!token) throw new UnauthorizedException('Invalid refresh token');
    return this.respond(res, await this.sessions.refresh(token));
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = this.refreshCookie(req);
    if (token) await this.sessions.close(token);
    res.clearCookie(REFRESH_COOKIE, { path: ENV.REFRESH_COOKIE_PATH });
  }

  @Get('me')
  async me(@CurrentUser() user: AuthUser) {
    return ApiResponse.success(await this.userService.getUserById(user.id));
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(updateProfileSchema)) dto: UpdateProfileDto,
  ) {
    await this.account.updateProfile(user.id, dto);
    return ApiResponse.success(await this.userService.getUserById(user.id));
  }

  @Throttle(strict)
  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async changePassword(
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Body(new ZodValidationPipe(changePasswordSchema)) dto: ChangePasswordDto,
  ) {
    await this.account.changePassword(user.id, dto, this.refreshCookie(req));
  }

  private refreshCookie(req: Request): string | undefined {
    return (req.cookies as Record<string, string | undefined>)[REFRESH_COOKIE];
  }

  // Refresh token travels only in an httpOnly cookie; the access token goes in the body.
  private respond(res: Response, { accessToken, refreshToken }: Tokens) {
    res.cookie(REFRESH_COOKIE, refreshToken, {
      httpOnly: true,
      secure: ENV.NODE_ENV === NodeEnvironment.Production,
      sameSite: 'strict',
      path: ENV.REFRESH_COOKIE_PATH,
      maxAge: ENV.REFRESH_TOKEN_TTL * 1000,
    });
    return ApiResponse.success({ accessToken });
  }
}
