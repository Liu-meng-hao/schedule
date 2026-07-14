# 登录成功后的业务路线（详细版）

本文件描述登录成功后前端应按顺序实现的业务流程，覆盖普通用户与管理员分支，并结合接口文档中的 API 依赖关系。目标是让应用在用户完成登录后，完成“身份确认 → 基础数据初始化 → 业务数据加载 → 角色分支功能”的完整链路。

---

## 0. 前置说明

- 所有受保护接口必须携带：`Authorization: Bearer <token>`
- 响应统一格式：`{ code, message, data }`，`code === 0` 视为成功
- 登录接口已完成：`POST /api/auth/login`

---

## 1. 登录成功后必须完成的初始化链路（必做）

### 1.1 保存会话与用户信息（立即做）

- **动作**
  - 保存 `token` 与 `expires_in`
  - 保存 `user` 基础信息（登录返回中包含）
- **目的**
  - 保障后续接口可访问
  - 快速渲染初始 UI（昵称、头像、角色）

### 1.2 拉取/刷新用户信息（推荐做）

- **接口**
  - `GET /api/users/me`（基础信息）
  - 或 `POST /api/users/refresh`（同步钉钉最新信息）
- **目的**
  - 保证用户信息真实一致（部门、手机号、头像等）
  - 角色识别（普通用户 / 管理员）

### 1.3 拉取当前学期（必做）

- **接口**
  - `GET /api/semesters/current`
- **目的**
  - 学期是课表与考勤的核心依赖
  - 若无激活学期，应显示友好提示或空态

### 1.4 拉取作息配置（必做）

- **接口**
  - `GET /api/schedule/info`
- **目的**
  - 用于计算节次/时间窗
  - 页面显示课表时需要 periods 与 current_mode

---

## 2. 进入主流程（普通用户）

### 2.1 课表首页（优先）

- **接口**
  - `GET /api/schedules/week?week=当前周`
- **依赖**
  - 需要 current semester、schedule info 已加载
- **目标**
  - 显示本周课表
  - 支持切换周、查看详情

### 2.2 全部课程列表（可选）

- **接口**
  - `GET /api/schedules/all?page=&page_size=`
- **目标**
  - 用于课程搜索或展示全部课程

### 2.3 课程新增与编辑（可选）

- **接口**
  - 新增：`POST /api/schedules/create`
  - 更新：`PUT /api/schedules/update/:id`
  - 删除：`DELETE /api/schedules/delete/:id`
- **注意**
  - 校验 day_of_week/section/week_list 等字段

---

## 3. 考勤相关（普通用户能看部分）

### 3.1 指定节次出勤状态

- **接口**
  - `GET /api/attendance/slots/status`
- **用途**
  - 查看某天某节的出勤状态
  - 支持按部门筛选（dept_ids）

---

## 4. 管理员分支（角色为 Admin / SuperAdmin）

### 4.1 管理员入口

- **前置**
  - `user.role` 为 1 或 2
  - 页面层面展示“管理”入口

### 4.2 部门管理

- **接口**
  - `GET /api/admin/departments`
  - `POST /api/admin/departments/sync`
  - `PATCH /api/admin/departments/:id/status`
  - `DELETE /api/admin/departments/:id`

### 4.3 用户管理

- **接口**
  - `POST /api/admin/users/sync_all`
  - `PATCH /api/admin/users/:id/status`
  - `DELETE /api/admin/users/:id`

### 4.4 考勤统计（管理员）

- **接口**
  - `GET /api/attendance/record/detail`
  - `GET /api/attendance/record/snapshot`
  - `POST /api/attendance/record/trigger`
  - `GET /api/attendance/record/list`
- **用途**
  - 获取统计详情、快照、触发统计、列表查询

---

## 5. 推荐的前端状态结构（可落地到 store）

- **Auth**
  - `token`, `expiresAt`
- **User**
  - `userId`, `name`, `avatar`, `role`, `deptIds`
- **Semester**
  - `currentSemester`
- **ScheduleSettings**
  - `periods`, `currentMode`
- **Schedule**
  - `currentWeek`, `weekCourses`
- **UI**
  - `loading`, `error`, `emptyState`

---

## 6. 推荐的页面进入顺序（用户体验）

1. 登录成功 → 进入“加载中”状态
2. 获取用户信息 → 显示头像、昵称
3. 获取学期 → 获取作息 → 进入课表首页
4. 课表加载完成 → 展示周视图
5. 若为管理员 → 在 Tab/菜单中显示管理入口

---

## 7. 错误与空态处理（必须）

- `10000` 未登录：清理 token，回到登录页
- `30001` 无激活学期：提示“当前无学期配置”
- `20001/20002` 参数错误：前端校验与提示
- 网络错误：显示重试按钮

---

## 8. 实施优先级建议

1. **登录成功后的初始化链路**（用户信息 / 学期 / 作息）
2. **课表首页**（本周课表）
3. **管理员入口与部门/用户管理**
4. **考勤统计与高级功能**

---

如需我将上述步骤拆成具体开发任务清单（含页面、状态、接口调用点），可以继续告诉我你当前要从哪个页面开始实现。  
