import { BadRequestException, Injectable } from "@nestjs/common";
import * as fs from "fs/promises";
import * as path from "path";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { Project } from "./entities/project.entity";
import { ProjectQueryDto } from "./dto/project-query.dto";
import { CreateProjectDto, InspectCodeFileDto, UpdateProjectDto } from "./dto/project-form.dto";
import { SysUser } from "@/system/user/entities/sys-user.entity";

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(SysUser)
    private readonly userRepository: Repository<SysUser>
  ) {}

  async getProjectPage(query: ProjectQueryDto) {
    const page = query.pageNum || 1;
    const size = query.pageSize || 10;
    const qb = this.projectRepository.createQueryBuilder("project");

    qb.where("project.isDeleted = :isDeleted", { isDeleted: 0 });

    if (query.keywords) {
      qb.andWhere("(project.name LIKE :keywords OR project.location LIKE :keywords)", {
        keywords: `%${query.keywords}%`,
      });
    }

    if (query.stage) {
      qb.andWhere("project.stage = :stage", { stage: query.stage });
    }

    qb.orderBy("project.createTime", "DESC");

    const [list, total] = await qb
      .skip((page - 1) * size)
      .take(size)
      .getManyAndCount();

    const enrichedList = await this.attachUserNames(list);

    return {
      data: enrichedList,
      page: {
        pageNum: page,
        pageSize: size,
        total,
      },
    };
  }

  async createProject(form: CreateProjectDto & { createBy: string }) {
    const project = this.projectRepository.create({
      name: form.name,
      location: form.location,
      productManagerIds: this.normalizeIds(form.productManagerIds),
      developerIds: this.normalizeIds(form.developerIds),
      stage: form.stage,
      description: form.description || null,
      ...this.pickDeclarationFields(form),
      documents: form.documents || [],
      imageUrls: form.imageUrls || [],
      codeFiles: form.codeFiles || [],
      createBy: form.createBy,
      isDeleted: 0,
    });

    const savedProject = await this.projectRepository.save(project);
    savedProject.codeFiles = this.normalizeCodeFileProjectInfo(
      savedProject.codeFiles,
      savedProject.id,
      form.createBy
    );
    return await this.projectRepository.save(savedProject);
  }

  async getProjectFormData(id: string) {
    const project = await this.projectRepository.findOne({
      where: { id: id.toString(), isDeleted: 0 },
    });
    if (!project) return null;

    return {
      id: project.id,
      name: project.name,
      location: project.location,
      productManagerIds: this.parseIds(project.productManagerIds),
      developerIds: this.parseIds(project.developerIds),
      stage: project.stage,
      description: project.description || "",
      declarationUnitId: project.declarationUnitId || "",
      declarationUnitName: project.declarationUnitName || "",
      cooperationUnits: project.cooperationUnits || "",
      unitContactPerson: project.unitContactPerson || "",
      ipType: project.ipType || "",
      declarationStatus: project.declarationStatus || "",
      declarationCompleted: Boolean(project.declarationCompleted),
      acceptanceNo: project.acceptanceNo || "",
      certificateNo: project.certificateNo || "",
      submitDate: project.submitDate || "",
      completeDate: project.completeDate || "",
      internalHandler: project.internalHandler || "",
      feeUnit: project.feeUnit || "",
      declarationRemark: project.declarationRemark || "",
      documents: project.documents || [],
      imageUrls: project.imageUrls || [],
      codeFiles: project.codeFiles || [],
    };
  }

  async updateProject(id: string, form: UpdateProjectDto & { updateBy: string }) {
    const project = await this.projectRepository.findOne({
      where: { id: id.toString(), isDeleted: 0 },
    });
    if (!project) return false;

    Object.assign(project, {
      name: form.name,
      location: form.location,
      productManagerIds: this.normalizeIds(form.productManagerIds),
      developerIds: this.normalizeIds(form.developerIds),
      stage: form.stage,
      description: form.description || null,
      ...this.pickDeclarationFields(form),
      documents: form.documents || [],
      imageUrls: form.imageUrls || [],
      codeFiles: this.normalizeCodeFileProjectInfo(form.codeFiles, project.id, form.updateBy),
      updateBy: form.updateBy,
      updateTime: new Date(),
    });

    await this.projectRepository.save(project);
    return true;
  }

  async inspectCodeFile(form: InspectCodeFileDto & { currentUserId: string }) {
    const localPath = (form.localPath || "").trim();
    if (!localPath) {
      throw new BadRequestException("请填写代码包本地路径");
    }

    let stat;
    try {
      stat = await fs.stat(localPath);
    } catch {
      throw new BadRequestException("文件路径不存在，请检查本机路径是否正确");
    }

    const parsedPath = path.parse(localPath);
    const isDirectory = stat.isDirectory();
    if (!stat.isFile() && !isDirectory) {
      throw new BadRequestException("当前路径不是文件或文件夹，请检查路径是否正确");
    }

    const directoryInfo = isDirectory ? await this.getDirectoryInfo(localPath) : null;
    return {
      name: parsedPath.base,
      size: directoryInfo?.size ?? stat.size,
      type: isDirectory ? "folder" : parsedPath.ext ? parsedPath.ext.slice(1).toLowerCase() : "unknown",
      kind: isDirectory ? "folder" : "file",
      fileCount: directoryInfo?.fileCount ?? 1,
      localPath,
      uploadTime: new Date().toISOString(),
      projectId: "",
      uploadBy: form.currentUserId,
      remark: form.remark || "",
    };
  }

  private async getDirectoryInfo(directoryPath: string) {
    let size = 0;
    let fileCount = 0;
    const entries = await fs.readdir(directoryPath, { withFileTypes: true });

    for (const entry of entries) {
      const entryPath = path.join(directoryPath, entry.name);
      if (entry.isDirectory()) {
        const childInfo = await this.getDirectoryInfo(entryPath);
        size += childInfo.size;
        fileCount += childInfo.fileCount;
      } else if (entry.isFile()) {
        const stat = await fs.stat(entryPath);
        size += stat.size;
        fileCount += 1;
      }
    }

    return { size, fileCount };
  }

  async deleteProjects(ids: string[]) {
    if (!ids.length) return true;
    await this.projectRepository.update(ids, { isDeleted: 1, updateTime: new Date() });
    return true;
  }

  private normalizeIds(ids?: Array<string | number> | string | null) {
    if (Array.isArray(ids)) {
      return ids.map((id) => id.toString()).filter(Boolean).join(",");
    }
    if (typeof ids === "string") {
      return ids
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
        .join(",");
    }
    return "";
  }

  private parseIds(ids?: string | null) {
    if (!ids) return [];
    return ids
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
  }

  private pickDeclarationFields(form: CreateProjectDto) {
    return {
      declarationUnitId: form.declarationUnitId || null,
      declarationUnitName: form.declarationUnitName || null,
      cooperationUnits: form.cooperationUnits || null,
      unitContactPerson: form.unitContactPerson || null,
      ipType: form.ipType || null,
      declarationStatus: form.declarationStatus || null,
      declarationCompleted: form.declarationCompleted ? 1 : 0,
      acceptanceNo: form.acceptanceNo || null,
      certificateNo: form.certificateNo || null,
      submitDate: form.submitDate || null,
      completeDate: form.completeDate || null,
      internalHandler: form.internalHandler || null,
      feeUnit: form.feeUnit || null,
      declarationRemark: form.declarationRemark || null,
    };
  }

  private normalizeCodeFileProjectInfo(
    codeFiles: CreateProjectDto["codeFiles"] = [],
    projectId: string,
    userId: string
  ) {
    return (codeFiles || []).map((file) => ({
      ...file,
      projectId,
      uploadBy: file.uploadBy || userId,
      uploadTime: file.uploadTime || new Date().toISOString(),
    }));
  }

  private async attachUserNames(projects: Project[]) {
    const userIds = Array.from(
      new Set(
        projects.flatMap((project) => [
          ...this.parseIds(project.productManagerIds),
          ...this.parseIds(project.developerIds),
        ])
      )
    );

    const users = userIds.length
      ? await this.userRepository.find({
          where: { id: In(userIds), isDeleted: 0 },
          select: ["id", "nickname", "username"],
        })
      : [];

    const userNameMap = new Map(users.map((user) => [user.id, user.nickname || user.username]));

    return projects.map((project) => {
      const productManagerIds = this.parseIds(project.productManagerIds);
      const developerIds = this.parseIds(project.developerIds);
      return {
        ...project,
        productManagerIds,
        developerIds,
        productManagerNames: productManagerIds.map((id) => userNameMap.get(id)).filter(Boolean),
        developerNames: developerIds.map((id) => userNameMap.get(id)).filter(Boolean),
      };
    });
  }
}
