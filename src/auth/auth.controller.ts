import {
  Body,
  Controller,
  Delete,
  forwardRef,
  Get,
  Inject,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { v4 as uuidv4 } from "uuid";
import { AuthService } from "./auth.service";
import { LoginRequestDto } from "./dto/login-request.dto";
import { LoginResultDto } from "./dto/login-result.dto";
import { Public } from "../common/decorators/auth.decorator";
import { Log } from "../common/decorators/log.decorator";
import { RateLimit } from "../common/decorators/rate-limit.decorator";
import { ActionTypeValue } from "../common/enums/action-type.enum";
import { LogModuleValue } from "../common/enums/log-module.enum";
import { RedisService } from "../common/redis/redis.service";
import { ToolsService } from "../common/utils/captcha.util";

@ApiTags("01.认证中心")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly toolsService: ToolsService,
    @Inject(forwardRef(() => RedisService))
    private readonly redisService: RedisService
  ) {}

  @ApiOperation({ summary: "登录接口" })
  @ApiOkResponse({ type: LoginResultDto })
  @Public()
  @RateLimit({ limit: 5, windowSec: 60 })
  @Post("login")
  async login(@Body() loginDto: LoginRequestDto) {
    return await this.authService.login(loginDto);
  }

  @ApiOperation({ summary: "短信验证码登录" })
  @Public()
  @RateLimit({ limit: 5, windowSec: 60 })
  @Post("login/sms")
  async loginBySms(@Query("mobile") mobile: string, @Query("code") code: string) {
    return await this.authService.loginBySms(mobile, code);
  }

  @ApiOperation({ summary: "发送登录短信验证码" })
  @Public()
  @RateLimit({ limit: 1, windowSec: 60 })
  @Post("sms/code")
  async sendLoginVerifyCode(@Query("mobile") mobile: string) {
    await this.authService.sendSmsLoginCode(mobile);
    return null;
  }

  @ApiOperation({ summary: "注销登录" })
  @Log(LogModuleValue.LOGIN, ActionTypeValue.LOGOUT)
  @Delete("logout")
  async logout(@Req() req: any) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring("Bearer ".length);
      await this.authService.blacklistToken(token);
    }

    req["user"] = null;
    return null;
  }

  @ApiOperation({ summary: "获取验证码" })
  @Public()
  @Get("captcha")
  async getCode() {
    const svgCaptcha = await this.toolsService.captche();
    const captchaId = uuidv4();
    await this.redisService.set(`captcha:image:${captchaId}`, svgCaptcha.captcha.text, 120);
    return {
      captchaBase64: svgCaptcha.base64,
      captchaId,
      captchaCode: svgCaptcha.captcha.text,
    };
  }

  @ApiOperation({ summary: "刷新令牌" })
  @Public()
  @Post("refresh-token")
  async refreshToken(@Query("refreshToken") refreshToken: string) {
    return await this.authService.refreshToken(refreshToken);
  }
}
