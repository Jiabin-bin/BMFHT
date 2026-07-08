import { Body, Controller, Delete, Get, Param, Post, Put, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { Permissions } from "@/common/decorators/auth.decorator";
import { ProjectService } from "./project.service";
import { ProjectQueryDto } from "./dto/project-query.dto";
import { CreateProjectDto, InspectCodeFileDto, UpdateProjectDto } from "./dto/project-form.dto";

@ApiTags("项目管理")
@Controller("projects")
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @ApiOperation({ summary: "项目分页列表" })
  @Get()
  @Permissions("project:list")
  async getProjectPage(@Query() query: ProjectQueryDto) {
    return await this.projectService.getProjectPage(query);
  }

  @ApiOperation({ summary: "新增项目" })
  @Post()
  @Permissions("project:create")
  async createProject(
    @CurrentUser("userId") currentUserId: string,
    @Body() formData: CreateProjectDto
  ) {
    await this.projectService.createProject({ ...formData, createBy: currentUserId });
    return { success: true };
  }

  @ApiOperation({ summary: "项目表单数据" })
  @Get(":id/form")
  @Permissions("project:update")
  async getProjectForm(@Param("id") id: string) {
    return await this.projectService.getProjectFormData(id);
  }

  @ApiOperation({ summary: "修改项目" })
  @Put(":id")
  @Permissions("project:update")
  async updateProject(
    @Param("id") id: string,
    @CurrentUser("userId") currentUserId: string,
    @Body() formData: UpdateProjectDto
  ) {
    await this.projectService.updateProject(id, { ...formData, updateBy: currentUserId });
    return { success: true };
  }

  @ApiOperation({ summary: "读取本机代码包信息" })
  @Post("code-files/inspect")
  @Permissions("project:create", "project:update")
  async inspectCodeFile(
    @CurrentUser("userId") currentUserId: string,
    @Body() formData: InspectCodeFileDto
  ) {
    return await this.projectService.inspectCodeFile({ ...formData, currentUserId });
  }

  @ApiOperation({ summary: "删除项目" })
  @Delete(":ids")
  @Permissions("project:delete")
  async deleteProjects(@Param("ids") ids: string) {
    const idArray = ids
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    await this.projectService.deleteProjects(idArray);
    return { success: true };
  }
}
