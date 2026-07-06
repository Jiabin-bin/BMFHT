import { IsNotEmpty, IsOptional } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 登录请求
 */
export class LoginRequestDto {
  @IsNotEmpty({
    message: "用户名不能为空",
  })
  @ApiProperty({
    example: "admin",
    description: "用户名",
  })
  username: string;

  @IsNotEmpty({
    message: "密码不能为空",
  })
  @ApiProperty({
    example: "123456",
    description: "密码",
  })
  password: string;

  @IsOptional()
  @ApiProperty({
    example: "9099",
    description: "验证码",
    required: false,
  })
  captchaCode?: string;

  @IsOptional()
  @ApiProperty({
    example: "998899",
    description: "验证码ID",
    required: false,
  })
  captchaId?: string;
}
