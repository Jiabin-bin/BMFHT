import { Transform } from "class-transformer";
import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class ProjectFileDto {
  @IsString()
  name: string;

  @IsString()
  url: string;

  @IsOptional()
  @IsString()
  stage?: string;
}

export class ProjectCodeFileDto {
  @IsString()
  name: string;

  @IsNumber()
  size: number;

  @IsString()
  type: string;

  @IsString()
  kind: string;

  @IsNumber()
  fileCount: number;

  @IsString()
  localPath: string;

  @IsString()
  uploadTime: string;

  @IsString()
  projectId: string;

  @IsString()
  uploadBy: string;

  @IsOptional()
  @IsString()
  remark?: string;
}

export class InspectCodeFileDto {
  @IsString()
  localPath: string;

  @IsOptional()
  @IsString()
  remark?: string;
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
  @IsString()
  declarationUnitId?: string;

  @IsOptional()
  @IsString()
  declarationUnitName?: string;

  @IsOptional()
  @IsString()
  cooperationUnits?: string;

  @IsOptional()
  @IsString()
  unitContactPerson?: string;

  @IsOptional()
  @IsString()
  ipType?: string;

  @IsOptional()
  @IsString()
  declarationStatus?: string;

  @IsOptional()
  @IsBoolean()
  declarationCompleted?: boolean;

  @IsOptional()
  @IsString()
  acceptanceNo?: string;

  @IsOptional()
  @IsString()
  certificateNo?: string;

  @IsOptional()
  @IsString()
  submitDate?: string;

  @IsOptional()
  @IsString()
  completeDate?: string;

  @IsOptional()
  @IsString()
  internalHandler?: string;

  @IsOptional()
  @IsString()
  feeUnit?: string;

  @IsOptional()
  @IsString()
  declarationRemark?: string;

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => normalizeFiles(value))
  documents?: ProjectFileDto[];

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => normalizeImageUrls(value))
  imageUrls?: string[];

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => normalizeCodeFiles(value))
  codeFiles?: ProjectCodeFileDto[];
}

export class UpdateProjectDto extends CreateProjectDto {}

function normalizeFiles(value: unknown): ProjectFileDto[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): ProjectFileDto | null => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const name = typeof record.name === "string" ? record.name : "";
      const url = typeof record.url === "string" ? record.url : "";
      const stage = typeof record.stage === "string" ? record.stage : "";
      return name && url ? { name, url, stage } : null;
    })
    .filter((item): item is ProjectFileDto => Boolean(item));
}

function normalizeImageUrls(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function normalizeCodeFiles(value: unknown): ProjectCodeFileDto[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): ProjectCodeFileDto | null => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const name = typeof record.name === "string" ? record.name : "";
      const size = Number(record.size || 0);
      const type = typeof record.type === "string" ? record.type : "";
      const kind = typeof record.kind === "string" ? record.kind : "file";
      const fileCount = Number(record.fileCount || 0);
      const localPath = typeof record.localPath === "string" ? record.localPath : "";
      const uploadTime = typeof record.uploadTime === "string" ? record.uploadTime : "";
      const projectId = typeof record.projectId === "string" ? record.projectId : "";
      const uploadBy = typeof record.uploadBy === "string" ? record.uploadBy : "";
      const remark = typeof record.remark === "string" ? record.remark : "";
      return name && localPath
        ? { name, size, type, kind, fileCount, localPath, uploadTime, projectId, uploadBy, remark }
        : null;
    })
    .filter((item): item is ProjectCodeFileDto => Boolean(item));
}
