# 课表线实现任务清单（从课表首页开始）

适用范围：钉钉小程序前端。当前课表首页位于 `pages/schedule/`，并依赖全局 `app.js` 的基础数据请求与用户信息。

---

## A. 课表首页（核心起点）

- [x] A1. 梳理首页数据来源与依赖
  - 页面入口：`pages/schedule/index.js`，依赖全局 `app.js` 的系统配置与登录态。
  - 课表数据：`getMyScheduleData` → `GET /course/findCourseOfWeek`（参数：`week`、`userid`）
  - 有/无课统计：`getLessonUserCount` → `GET /course/findUserClassList`（参数：筛选条件 + `startWeek`）
  - 当前周：`app.getNowWeekRequest` → `GET /sys/getWeek`（参数：`nowday`）
  - 周日期/月：`app.getMonthAndDaysRequest` → `GET /sys/getDayListByWeek`（参数：`startWeek`）
  - 上下课时间：`app.getLessonTimesRequest` → `GET /sys/getClassTime`
  - 用户信息依赖：`app.userInfo.userid`（来自登录态 `app.onLaunch` → `syncUserInfoFromDB`）
  - 筛选缓存：`filterData`（`dd.getStorage`，默认空数组结构）
  - 关键联动：切周时刷新周日期 + 课表 + 有/无课统计
- [ ] A2. 统一使用新接口（不再走旧接口）
  - 课表周视图：`GET /api/schedules/week?week=`
  - 不再依赖旧的 `/sys/*` 与 `/course/*` 课表接口
  - 旧接口“有/无课统计”迁移为管理员考勤功能（此处不实现）
- [ ] A3. 首页主流程（周视图 + 切周）
  - 进入页面时调用 `/api/schedules/week`，读取 `data.week`
  - 填充 `weekPickerIndex/month/days` 与 `lessonTimes`
  - 渲染 `data.items` 到周视图表格
  - 切换周时仅刷新 `/api/schedules/week`
  - 点击单元格跳转详情页（已有 `lectureDetail`）
- [ ] A4. 首页异常与空态
  - 无学期/无课程提示
  - 请求失败可重试
  - `userInfo.userid` 未就绪时的兜底（避免固定延时）
- [ ] A5. 首页交互与体验
  - 加载中提示、切周时局部 loading
  - 今日高亮/当前周标识
  - 空课表的统一展示样式

---

## B. 课表详情（单节/时间段）

- [ ] B1. 单节课详情
  - 页面：`pages/subPages/lectureDetail/`
  - 接口：`/course/findUserByClass`、`/course/selectUserCount`
- [ ] B2. 迟到/缺勤标记
  - 接口：`/latecomers/queryLatecommers`、`/latecomers/addLateUsers`、`/latecomers/logicalDeletion`
- [ ] B3. 时间段多节详情
  - 页面：`pages/subPages/lectureDetailByTime/`
  - 接口：`/course/findUserByClassInPeriod`、`/course/selectUserCountInPeriod`

---

## C. 课表筛选（高级筛选入口）

- [ ] C1. 筛选条件缓存与恢复
  - 页面：`pages/subPages/filterOperate/`
  - 缓存键：`filterData`
- [ ] C2. 筛选联动与新接口适配
  - 若 `GET /api/schedules/week` 支持筛选参数，则按筛选条件重拉列表
  - 若不支持，暂仅影响展示侧（本期不做有/无课统计）

---

## D. 课程管理（用户维度）

- [ ] D1. 课程列表
  - 页面：`pages/course/`
  - 接口：`GET /api/schedules/all?page=&page_size=`
  - 列表字段映射：`course_name/teacher/location/day_of_week/section/week_list/semester`
  - 分页：`data.page/data.page_size/data.total/data.items`
- [ ] D2. 课程新增/编辑
  - 页面：`pages/subPages/addCourse/`
  - 新增：`POST /api/schedules/create`
  - 更新：`PUT /api/schedules/update/:id`
  - 详情：`GET /api/schedule/:id`
  - `week_list` 字符串生成（如 `"1,2,3"`）
- [ ] D3. 删除课程
  - 接口：`DELETE /api/schedules/delete/:id`
  - 二次确认与删除后刷新列表

---

## E. 课表共享与导入

- [ ] E1. 搜索用户
  - 页面：`pages/operate/`
  - 接口：`GET /api/search?keyword=&page=&page_size=`
- [ ] E2. 查看他人课表
  - 页面：`pages/subPages/userDetail/`
  - 接口：`GET /api/users/:id`、`GET /api/schedules/week?week=&user_id=`
- [ ] E3. 导入他人课表
  - 页面：`pages/subPages/inputFromOtherUserCourse/`
  - 接口：`POST /api/schedules/import`

---

## F. 课表提醒（增强体验）

- [ ] F1. 提醒开关与课程提醒
  - 页面：`pages/subPages/courseCalendarPage/`
  - 接口：`/calendar/selectIsOpen`、`/calendar/selectCourses`
- [ ] F2. 设置提醒
  - 接口：`/calendar/setRemind`、`/calendar/setCourseRemind`

---

## G. 关键测试清单（按页面验证）

- [ ] G1. 课表首页：切周/筛选/空态/网络失败
- [ ] G2. 课表详情：人员列表/统计/迟到标记
- [ ] G3. 课程管理：增/改/删/刷新
- [ ] G4. 导入流程：搜索 → 详情 → 导入成功
- [ ] G5. 课程提醒：开关/单课程提醒

---

## H. 建议的落地顺序（迭代节奏）

1. 课表首页（A1-A5）
2. 课表详情（B1-B3）
3. 课表筛选（C1-C2）
4. 课程管理（D1-D3）
5. 课表共享与导入（E1-E3）
6. 课程提醒（F1-F2）

