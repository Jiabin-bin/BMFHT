import { IsArray, IsOptional, IsString } from "class-validator";
import { Transform } from "class-transformer";

export class ProjectFileDto {
  @IsString()
  name: string;

  @IsString()
  url: string;
}

export class CreateProjectDto {
  @IsString()
  name: string;

  @IsString()
  location: string;

  @IsArray()
  productManagerIds: Array<string | number>;

  @IsArray()
  developerIds: Array<string | number>;

  @IsString()
  stage: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => normalizeFiles(value))
  documents?: ProjectFileDto[];

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => normalizeFiles(value))
  codeFiles?: ProjectFileDto[];
}

export class UpdateProjectDto extends CreateProjectDto {}

function normalizeFiles(value: unknown): ProjectFileDto[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const name = typeof record.name === "string" ? record.name : "";
      const url = typeof record.url === "string" ? record.url : "";
      return name && url ? { name, url } : null;
    })
    .filter((item): item is ProjectFileDto => Boolean(item));
}
