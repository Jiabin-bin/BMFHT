import { Column, Entity } from "typeorm";
import { BaseEntity } from "@/common/entities/base.entity";

@Entity("bmf_project")
export class Project extends BaseEntity {
  @Column({ length: 100, comment: "项目名称" })
  name: string;

  @Column({ length: 255, comment: "地点" })
  location: string;

  @Column({ name: "product_manager_ids", type: "text", nullable: true, comment: "产品经理用户ID集合" })
  productManagerIds?: string | null;

  @Column({ name: "developer_ids", type: "text", nullable: true, comment: "开发人员用户ID集合" })
  developerIds?: string | null;

  @Column({ length: 30, comment: "开发阶段，关联字典 project_stage" })
  stage: string;

  @Column({ type: "text", nullable: true, comment: "简介" })
  description?: string | null;

  @Column({ type: "json", nullable: true, comment: "文档文件列表" })
  documents?: Array<{ name: string; url: string; stage?: string }> | null;

  @Column({ name: "image_urls", type: "json", nullable: true, comment: "项目图片列表" })
  imageUrls?: string[] | null;

  @Column({ name: "code_files", type: "json", nullable: true, comment: "代码文件列表" })
  codeFiles?: Array<{
    name: string;
    size: number;
    type: string;
    kind: string;
    fileCount: number;
    localPath: string;
    uploadTime: string;
    projectId: string;
    uploadBy: string;
    remark?: string;
  }> | null;
}
