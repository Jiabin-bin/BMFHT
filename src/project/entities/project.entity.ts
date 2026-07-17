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

  @Column({ name: "declaration_unit_id", length: 100, nullable: true, comment: "申报归属单位ID" })
  declarationUnitId?: string | null;

  @Column({ name: "declaration_unit_name", length: 255, nullable: true, comment: "申报归属单位全称" })
  declarationUnitName?: string | null;

  @Column({ name: "cooperation_units", type: "text", nullable: true, comment: "合作协作单位" })
  cooperationUnits?: string | null;

  @Column({ name: "unit_contact_person", length: 255, nullable: true, comment: "单位对接经办人" })
  unitContactPerson?: string | null;

  @Column({ name: "ip_type", length: 50, nullable: true, comment: "知识产权类型" })
  ipType?: string | null;

  @Column({ name: "declaration_status", length: 50, nullable: true, comment: "申报状态" })
  declarationStatus?: string | null;

  @Column({ name: "declaration_completed", type: "tinyint", default: 0, comment: "申报完成标记" })
  declarationCompleted?: number;

  @Column({ name: "acceptance_no", length: 100, nullable: true, comment: "申报受理号" })
  acceptanceNo?: string | null;

  @Column({ name: "certificate_no", length: 100, nullable: true, comment: "证书编号/授权号" })
  certificateNo?: string | null;

  @Column({ name: "submit_date", type: "date", nullable: true, comment: "申报提交日期" })
  submitDate?: string | null;

  @Column({ name: "complete_date", type: "date", nullable: true, comment: "办结完成日期" })
  completeDate?: string | null;

  @Column({ name: "internal_handler", length: 100, nullable: true, comment: "申报承办人（内部）" })
  internalHandler?: string | null;

  @Column({ name: "fee_unit", length: 255, nullable: true, comment: "申报费用归属单位" })
  feeUnit?: string | null;

  @Column({ name: "declaration_remark", type: "text", nullable: true, comment: "申报备注" })
  declarationRemark?: string | null;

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
