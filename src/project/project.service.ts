import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { Project } from "./entities/project.entity";
import { ProjectQueryDto } from "./dto/project-query.dto";
import { CreateProjectDto, UpdateProjectDto } from "./dto/project-form.dto";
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
      documents: form.documents || [],
      codeFiles: form.codeFiles || [],
      createBy: form.createBy,
      isDeleted: 0,
    });

    return await this.projectRepository.save(project);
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
      documents: project.documents || [],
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
      documents: form.documents || [],
      codeFiles: form.codeFiles || [],
      updateBy: form.updateBy,
      updateTime: new Date(),
    });

    await this.projectRepository.save(project);
    return true;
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
