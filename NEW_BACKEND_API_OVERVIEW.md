# 新后端接口说明（前端对接）

## 全局约定
- 响应格式统一为 `{ code, message, data }`
- `code = 0` 为成功
- 需要鉴权的接口统一加 Header：`Authorization: Bearer <token>`

## 认证（登录）
- `POST /api/auth/login`
- 请求体：
  - `auth_code`：钉钉临时授权码（必填）
  - `corp_id`：企业 ID（必填）
- 返回：
  - `token`：JWT
  - `expires_in`：过期秒数
  - `user`：用户基础信息

## 用户（需鉴权）
- `GET /api/users/me`：当前用户信息
- `POST /api/users/refresh`：同步钉钉用户信息
- `GET /api/users/:id`：指定用户信息
- **建议（性能）**：考勤相关接口若返回用户列表，请直接返回**完整用户对象**（含 `avatar`/`u_avatar`、`name`、`department`/`dept_ids`），避免前端按 id 逐个请求。或提供 `POST /api/users/batch`（请求体 `{ user_ids: [1,2,...] }`，返回用户数组），前端可 1 次请求替代 N 次。
- `GET /api/search`：搜索用户（keyword/page/page_size）

## 部门（获取列表统一接口）
- **`GET /api/departments`**：获取所有部门。**无论是否管理员、考勤筛选或管理后台，均使用此接口。** 返回 `data.items`: `[{ dept_id, name, parent_id, status }]`，`code === 0` 为成功。

## 管理员（需鉴权 + Admin）
部门（写操作 / 管理）：
- `POST /api/admin/departments/sync`：同步部门
- `PATCH /api/admin/departments/:id/status`：修改部门考勤显示状态
- `DELETE /api/admin/departments/:id`：删除部门

用户：
- `POST /api/admin/users/sync_all`
- `PATCH /api/admin/users/:id/status`
- `DELETE /api/admin/users/:id`
- `DELETE /api/admin/users/:id/courses`：删除该用户全部课程（管理员「用户管理」- 删除课表）。Path 参数 `id` 为用户 ID。返回 `{ code, message }`，`code === 0` 为成功。

## 课表（需鉴权）
- `POST /api/schedules/import`（见下方「导入课表文件」说明）
- `GET /api/schedules/week`（week 必填，user_id 可选）
- `GET /api/schedules/all`
- `POST /api/schedules/create`
- `PUT /api/schedules/update/:id` 
- `DELETE /api/schedules/delete/:id`

### 导入课表文件（POST /api/schedules/import）— 若返回「缺少文件参数」请后端排查
- **约定**：请求为 **multipart/form-data**，表单字段名必须为 **`file`**（必填），前端通过钉钉 PC 端 `dd.uploadFile` 上传，参数为 `name: "file"`, `filePath`, `fileName`。
- **若接口返回「缺少文件参数」**，请后端在接口入口处打印或日志记录：
  1. **Content-Type**：是否为 `multipart/form-data; boundary=...`。
  2. **表单字段名**：解析到的所有 part 的 name（如 `file`、`fileName` 等），确认是否存在名为 **`file`** 的 part。
  3. **file part**：若存在 `file`，其 `Content-Length` 或流大小是否大于 0（若为 0 可能是客户端未正确附上文件）。
- **常见后端原因**：
  - 框架按「表单字段名」取文件时使用了错误 key（如 `files`、`upload`、`课程表文件` 等），应使用 **`file`**。
  - 仅校验了 query/JSON body，未从 multipart 的 file part 读取。
  - 对 multipart 的解析方式与钉钉客户端实际发送的 boundary/格式不一致，导致解析不到 file。
- **前端已做**：`url`、`filePath`（钉钉返回的原始路径）、`name: "file"`、`fileName`（带 .xls/.xlsx）、`formData: {}`、Header `Authorization`，未修改 Content-Type（由客户端自动设为 multipart）。

## 考勤（需鉴权，部分管理员）
- `GET /api/attendance/slots/status`
- `GET /api/attendance/slots/users/:user_id/leave`（Admin）
- `GET /api/attendance/record/detail`（Admin）
- `GET /api/attendance/record/snapshot`（Admin）
- `GET /api/attendance/record/ranking/weekly`：周考勤总结。Query：`week_offset`（可选，0=当前周，1=上周…）、`dept_ids`（可选，部门 id 逗号分隔，与考勤页部门筛选一致）。
- `POST /api/attendance/record/trigger`（Admin）
- `GET /api/attendance/record/list`（Admin）
- `POST /api/attendance/record/sign`（Admin，考勤代签）

### 考勤代签请求参数（无需 record_id）
- `POST /api/attendance/record/sign` 请求体需包含：
  - `date`（字符串，形如 `YYYY-MM-DD`）
  - `section`（数字，对应考勤节次）
  - `target_user_ids`（数组，用户 id 列表）
- `record_id` 不作为代签前置条件（不再依赖考勤详情 snapshot 返回值）。
- **示例**：`{ "code": 0, "message": "success", "data": { "success_ids": [456], "failed_ids": [] } }`

## 学期（需鉴权）
- `GET /api/semesters/current`

## 作息设置（需鉴权）
- `GET /api/schedule/info`
- `GET /api/schedule/current-mode`
- `POST /api/schedule/switch-mode`

## 角色与权限
- 角色：0 普通用户，1 管理员，2 超级管理员
- 管理员接口需要 `RequireAdmin`

## 错误码
- 10xxx：认证/权限
- 20xxx：参数
- 30xxx：业务
- 31xxx：用户
- 32xxx：考勤/排班
- 40xxx：系统
- 50xxx：钉钉服务
