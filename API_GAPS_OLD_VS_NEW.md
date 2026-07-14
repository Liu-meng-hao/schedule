# 新后端待补接口清单（给后端）

本文件用于后端补齐**新接口文档缺失但前端现有功能依赖**的接口。内容来源：旧接口清单 `FEATURES_AND_APIS.md` 与新接口清单 `NEW_BACKEND_API_OVERVIEW.md` 的对照结果。

---

## 使用约定

- 响应格式统一：`{ code, message, data }`
- 需要鉴权的接口统一加 Header：`Authorization: Bearer <token>`
- 若无特别说明，返回 `code=0` 视为成功

---

## A. 用户与组织信息

### A1. 用户部门名称查询（缺失）

- 用途：个人中心、用户详情展示“部门名称列表”
- 现状：仅有 `dept_ids`，无名称映射
- 建议新增
  - `GET /api/users/:id/departments`
  - Auth：是
  - 返回：`[{ id, name }]`
  - 备注：若已有部门表，可直接关联

### A2. 管理员角色管理（缺失）

- 用途：管理员管理页面（查看/设置管理员）
- 建议新增
  - `GET /api/admin/roles`（或 `GET /api/admin/users/roles`）
    - 返回管理员列表（含 role）
  - `PATCH /api/admin/users/:id/role`
    - body: `{ role: 0|1|2 }`
    - 0=普通用户，1=管理员，2=超级管理员
  - Auth：是（Admin）

### A3. 全体用户管理（缺失）

- 用途：管理员“用户管理”页面
- 建议新增
  - `GET /api/admin/users`
    - query: `page`, `page_size`, `keyword`(可选)
    - 返回：分页用户列表
  - `DELETE /api/admin/users/:id`
    - 删除指定用户
  - Auth：是（Admin）

---

## B. 课程/课表相关

### B0. GET /api/schedules/week 按 user_id 查他人课表（需后端支持）

- 现状：文档声明 `user_id` 可选，前端在查看他人详情页时传入 `user_id`
- 现象：查看自己的详情页课表正常，查看他人（如马华恩）详情页课表为空
- 可能原因：后端未正确按 `user_id` 过滤，或权限限制导致只返回当前用户课表
- 期望：传入 `user_id` 时，应返回该用户当周课表（需鉴权，可限制仅同企业可查看）

### B1. 按用户获取课程列表（缺失）

- 旧接口：`GET /course/findByUserid`
- 用途：课程列表页仅展示“我的课程”
- 现状：`GET /api/schedules/all` 会返回全量课程
- 建议新增
  - `GET /api/schedules/user/:user_id`
  - query: `page`, `page_size`（可选）
  - Auth：是

### B2. 获取课程详情（缺失）

- 旧接口：`GET /course/findByCourseId`
- 用途：课程编辑页打开时加载课程详情
- 建议新增
  - `GET /api/schedules/:id`
  - Auth：是

### B3. 导入他人课表（缺失）

- 旧接口：`POST /course/importFromOther`
- 用途：个人中心“导入他人课表”
- 建议新增
  - `POST /api/schedules/import-from-user`
  - body: `{ user_id }`
  - Auth：是（可加权限控制）

### B4. 有/无课统计（缺失）

- 旧接口：`GET /course/findUserClassList`
- 用途：课表首页统计面板
- 建议新增
  - `GET /api/attendance/summary`（命名建议）
  - query: `week`, `day_of_week`, `section`, `dept_ids?`
  - 返回：`{ have: [], none: [] }` 或统计结构
  - Auth：是

### B5. 上课人员列表与统计（缺失）

- 旧接口：
  - `GET /course/findUserByClass`
  - `GET /course/findUserByClassInPeriod`
  - `GET /course/selectUserCount`
  - `GET /course/selectUserCountInPeriod`
- 用途：课表详情页（单节课/时间段）人员列表与人数统计
- 建议新增
  - `GET /api/attendance/class/users`
  - `GET /api/attendance/class/stats`
  - query: `week`, `day_of_week`, `section`, `dept_ids?`
  - Auth：是（部分可 Admin）

### B6. 清空用户课表（缺失）

- 旧接口：`POST /course/delUserCourse`
- 用途：管理员用户管理的“清空课表”
- 建议新增
  - `DELETE /api/admin/users/:id/schedules`
  - Auth：是（Admin）

---

## C. 学期与作息配置（缺失）

### C1. 学期起始日配置（缺失）

- 旧接口：`GET /sys/getSchoolDay`、`POST /sys/setTermTime`
- 用途：管理员设置学期起始日期，前端用于计算周次
- 建议新增
  - `GET /api/semesters/start-date`
  - `POST /api/semesters/start-date`
  - body: `{ start_date: "YYYY-MM-DD" }`
  - Auth：是（Admin）

### C2. 节次时间配置（缺失）

- 旧接口：`POST /sys/setLessonTime`
- 用途：管理员设置节次时间
- 建议新增
  - `GET /api/schedule/periods`
  - `POST /api/schedule/periods`
  - body: `{ periods: [{ start, end }, ...] }`
  - Auth：是（Admin）

### C3. 权限配置读取/写入（缺失）

- 旧接口：`GET /sys/getSystemPower` 与 `set*Power`
- 用途：前端动态控制“添加/修改/删除/导入”等权限
- 建议新增
  - `GET /api/admin/permissions`
  - `PATCH /api/admin/permissions`
  - Auth：是（Admin）

---

## D. 部门 / 地点管理（缺失）

### D1. 部门筛选显示（缺失）

- 旧接口：`GET /dept/getDeptByFiler`、`POST /dept/setDeptFilter`、`POST /dept/del`
- 用途：筛选页的“部门显示/隐藏”能力
- 建议新增
  - `GET /api/departments/visible`
  - `PATCH /api/departments/:id/visible`
  - Auth：是（Admin）

### D2. 地点管理（缺失）

- 旧接口：`GET /location/getLocationsCondition`、`POST /location/setLocationShow`、`POST /location/deleteLocation`、`POST /location/updateLocation`
- 用途：地点筛选与地点管理
- 建议新增
  - `GET /api/locations`
  - `POST /api/locations`
  - `PATCH /api/locations/:id`
  - `DELETE /api/locations/:id`
  - Auth：是（Admin）

---

## E. 迟到/缺勤标记（缺失）

### E1. 迟到/缺勤记录

- 旧接口：`/latecomers/*`
- 用途：课表详情页的迟到/缺勤标记
- 建议新增
  - `GET /api/attendance/late`
  - `POST /api/attendance/late`
  - `DELETE /api/attendance/late/:id`
  - Auth：是（Admin 或老师权限）

---

## F. 课程提醒（缺失）

### F1. 课程提醒与日历

- 旧接口：`/calendar/*`
- 用途：课程提醒功能
- 建议新增
  - `GET /api/reminders/status`
  - `POST /api/reminders/status`
  - `GET /api/reminders/courses`
  - `POST /api/reminders/courses`
  - Auth：是

---

## 优先级建议（给后端排期参考）

1. A1 用户部门名称查询（个人中心/用户详情必需）
2. B1/B2 课程列表与课程详情（课程管理必需）
3. C1/C2 学期与作息配置（课表基础依赖）
4. B4/B5 统计与人员列表（课表详情增强）
5. D1/D2 部门地点管理（筛选与管理）
6. A2/A3/B6 管理员用户管理（管理端）
7. E/F 迟到与课程提醒（可延后）

---

如需我把这些接口进一步补成“字段定义 + 示例响应”，告诉我即可。
