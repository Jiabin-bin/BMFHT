import { IsOptional, IsString } from "class-validator";
import { BaseQueryDto } from "@/common/dto/base-query.dto";

export class ProjectQueryDto extends BaseQueryDto {
  @IsOptional()
  @IsString()
  keywords?: string;

  @IsOptional()
  @IsString()
  stage?: string;
}
