# 项目功能与接口对应表

## 项目概览
- 类型：钉钉小程序（课表/排课管理）
- 入口页：`app.json`
- 基础地址：`app.js` 中的 `BASE_URL = http://106.52.42.194:26665`

## 登录流程
对应文件：`app.js`
- 启动时读取本地缓存：`dd.getStorage("userInfo")`
- 已登录：调用 `GET /user/findUserById` 同步用户信息并更新本地缓存
- 未登录或读取失败：调用 `dd.getAuthCode()` 获取 `authCode`，再请求 `POST /user/register` 完成注册/登录
- 同步失败兜底：`/user/findUserById` 返回空时再次触发 `/user/register`

## 功能与接口映射

### 1) 课表页（个人课表 + 有/无课统计）
对应页面：`pages/schedule/index.js`
- 获取周课表：`GET /course/findCourseOfWeek`
- 统计有/无课人数：`GET /course/findUserClassList`
- 周信息/上下课时间（全局）：`GET /sys/getWeek`、`GET /sys/getDayListByWeek`、`GET /sys/getClassTime`

### 2) 课程管理（列表、删除）
对应页面：`pages/course/index.js`
- 获取用户课程列表：`GET /course/findByUserid`
- 删除课程：`POST /course/del`

### 3) 课程新增/修改
对应页面：`pages/subPages/addCourse/addCourse.js`
- 查询课程详情：`GET /course/findByCourseId`
- 添加课程：`POST /course/add`
- 修改课程：`POST /course/update`

### 4) 搜索用户
对应页面：`pages/operate/index.js`
组件：`components/UserSearchBox/UserSearchBox.js`、`components/SearchBox/SearchBox.js`
- 关键字搜索用户：`GET /user/matchUser`

### 5) 用户详情（他人课表与信息）
对应页面：`pages/subPages/userDetail/index.js`
- 查询用户信息：`GET /user/findUserById`
- 查询用户部门：`GET /user/getUserDept`
- 查询用户周课表：`GET /course/findCourseOfWeek`
- 周信息/上下课时间（全局）：`GET /sys/getWeek`、`GET /sys/getDayListByWeek`、`GET /sys/getClassTime`

### 6) 个人中心（信息同步、导入课表、管理员入口）
对应页面：`pages/profile/index.js`
- 查询用户部门：`GET /user/getUserDept`
- 查询用户信息：`GET /user/findUserById`
- 同步钉钉信息：`POST /user/update`
- 导入他人课表（跳转子页）：`POST /course/importFromOther`

### 7) 高级筛选
对应页面：`pages/subPages/filterOperate/index.js`
- 按部门/组别/性别/地点/周筛选：`GET /course/findUserClassList`

### 8) 课表详情（单节课：有课/无课/请假 + 迟到/缺勤标记）
对应页面：`pages/subPages/lectureDetail/index.js`
- 获取人员列表：`GET /course/findUserByClass`
- 获取人数统计：`GET /course/selectUserCount`
- 迟到/缺勤查询：`GET /latecomers/queryLatecommers`
- 迟到/缺勤标记：`POST /latecomers/addLateUsers`
- 取消迟到/缺勤：`POST /latecomers/logicalDeletion`

### 9) 课表详情（时间段：多节课）
对应页面：`pages/subPages/lectureDetailByTime/index.js`
- 获取人员列表：`GET /course/findUserByClassInPeriod`
- 获取人数统计：`GET /course/selectUserCountInPeriod`

### 10) 导入他人课表
对应页面：`pages/subPages/inputFromOtherUserCourse/index.js`
- 导入课表：`POST /course/importFromOther`

### 11) 课程提醒（课程日历）
对应页面：`pages/subPages/courseCalendarPage/index.js`
- 查询提醒开关与提前时间：`GET /calendar/selectIsOpen`
- 查询课程提醒列表：`GET /calendar/selectCourses`
- 设置全局提醒：`POST /calendar/setRemind`
- 设置单课程提醒：`POST /calendar/setCourseRemind`

### 12) 管理员平台（权限/同步/学期设置）
对应页面：`pages/subPages/adminPlatformPage/index.js`
- 获取学期起始日：`GET /sys/getSchoolDay`
- 设置学期起始日：`POST /sys/setTermTime`
- 设置课程权限：`POST /sys/setAddCoursePower`、`POST /sys/setModifyCoursePower`、`POST /sys/setDelCoursePower`
- 设置导入权限：`POST /sys/setAllowImportCourse`
- 同步用户：`POST /user/syncAllUserInfo`
- 同步部门：`POST /dept/syncDeptInfo`
- 更新地点：`POST /location/updateLocation`

### 13) 管理员管理
对应页面：`pages/subPages/adminUserManagementPage/index.js`
- 获取管理员列表：`GET /user/getUserList`
- 设置/取消管理员：`POST /user/setUserPost`

### 14) 用户管理（全体用户）
对应页面：`pages/subPages/userManager/index.js`
- 分页获取用户列表：`GET /user/findAllUsers`
- 删除用户：`POST /user/del`
- 删除用户课表：`POST /course/delUserCourse`

### 15) 地点显隐管理
对应页面：`pages/subPages/locationManagmentPage/index.js`
- 获取地点（显示/隐藏）：`GET /location/getLocationsCondition`
- 设置地点显示：`POST /location/setLocationShow`
- 删除地点：`POST /location/deleteLocation`

### 16) 上下课时间设置
对应页面：`pages/subPages/lectureTimeManagePage/index.js`
- 设置节次时间：`POST /sys/setLessonTime`

### 17) 启动与全局配置（初始化/权限/基础数据）
对应文件：`app.js`
- 用户注册：`POST /user/register`
- 用户信息同步：`GET /user/findUserById`
- 权限读取：`GET /sys/getSystemPower`
- 部门列表（筛选用）：`GET /dept/getDeptByFiler`
- 地点列表（筛选用）：`GET /location/getLocationsCondition`
- 周信息/上下课时间：`GET /sys/getWeek`、`GET /sys/getDayListByWeek`、`GET /sys/getClassTime`

## 接口按模块汇总

### 系统（`/sys`）
- `GET /sys/getClassTime`
- `GET /sys/getWeek`
- `GET /sys/getDayListByWeek`
- `GET /sys/getSystemPower`
- `GET /sys/getSchoolDay`
- `POST /sys/setAddCoursePower`
- `POST /sys/setModifyCoursePower`
- `POST /sys/setDelCoursePower`
- `POST /sys/setAllowImportCourse`
- `POST /sys/setTermTime`
- `POST /sys/setLessonTime`

### 用户（`/user`）
- `POST /user/register`
- `GET /user/findUserById`
- `GET /user/getUserDept`
- `POST /user/update`
- `GET /user/matchUser`
- `POST /user/syncAllUserInfo`
- `GET /user/getUserList`
- `POST /user/setUserPost`
- `GET /user/findAllUsers`
- `POST /user/del`

### 课程（`/course`）
- `GET /course/findByUserid`
- `GET /course/findByCourseId`
- `GET /course/findCourseOfWeek`
- `POST /course/add`
- `POST /course/update`
- `POST /course/del`
- `POST /course/importFromOther`
- `GET /course/findUserClassList`
- `GET /course/findUserByClass`
- `GET /course/findUserByClassInPeriod`
- `GET /course/selectUserCount`
- `GET /course/selectUserCountInPeriod`
- `POST /course/delUserCourse`

### 部门（`/dept`）
- `GET /dept/getDeptByFiler`
- `POST /dept/setDeptFilter`
- `POST /dept/del`
- `POST /dept/syncDeptInfo`

### 地点（`/location`）
- `GET /location/getLocationsCondition`
- `POST /location/setLocationShow`
- `POST /location/deleteLocation`
- `POST /location/updateLocation`

### 迟到/缺勤（`/latecomers`）
- `GET /latecomers/queryLatecommers`
- `POST /latecomers/addLateUsers`
- `POST /latecomers/logicalDeletion`

### 课程提醒（`/calendar`）
- `GET /calendar/selectIsOpen`
- `GET /calendar/selectCourses`
- `POST /calendar/setRemind`
- `POST /calendar/setCourseRemind`
