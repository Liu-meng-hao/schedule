# 修改课程不生效问题说明（Go 后端）

本文档仅说明“**修改课程成功提示，但列表未显示更新**”这一问题涉及的接口与后端修复方案。

---

## 1. 现象与结论

- 前端调用 `PUT /api/schedules/update/{id}` 返回 `200`，但响应体为：
```
{"code":20001,"message":"EOF"}
```
- 前端展示“修改成功”的原因已修复（现在会严格判断 `code`）。
- 由于更新实际失败，课程列表自然不会出现更新结果。

结论：**问题在后端 `PUT /api/schedules/update/{id}` 解析 JSON 失败。**

---

## 2. 出问题的接口与表现

| 接口 | 现象 | 问题 |
| --- | --- | --- |
| `PUT /api/schedules/update/{id}` | 返回 `code=20001, message="EOF"` | 后端无法读取/解析 JSON body |

---

## 3. 前端发送的请求是正确的

前端已使用 `Content-Type: application/json` 并发送 JSON body（Network 中可见）：
```json
{
  "course_name": "1",
  "teacher": "1",
  "location": "1",
  "day_of_week": 2,
  "section": 1,
  "week_list": "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20"
}
```

因此 `EOF` 来自后端读取失败，而非前端请求格式错误。

---

## 4. 后端（Go）修改方案

### 4.1 关键修复：PUT JSON 解析
目标：**确保 `PUT /api/schedules/update/{id}` 能读取 JSON body**

#### Gin 示例
```go
type UpdateScheduleReq struct {
  CourseName string `json:"course_name" binding:"required"`
  Teacher    string `json:"teacher" binding:"required"`
  Location   string `json:"location" binding:"required"`
  DayOfWeek  int    `json:"day_of_week" binding:"required"`
  Section    int    `json:"section" binding:"required"`
  WeekList   string `json:"week_list" binding:"required"`
}

func UpdateSchedule(c *gin.Context) {
  id := c.Param("id")
  var req UpdateScheduleReq
  if err := c.ShouldBindJSON(&req); err != nil {
    c.JSON(200, gin.H{"code": 20001, "message": err.Error()})
    return
  }
  // TODO: update by id
  c.JSON(200, gin.H{"code": 0, "message": "success"})
}
```

#### 原生 net/http 示例
```go
var req UpdateScheduleReq
decoder := json.NewDecoder(r.Body)
if err := decoder.Decode(&req); err != nil {
  respondJSON(w, 200, map[string]any{"code": 20001, "message": err.Error()})
  return
}
```

### 4.2 常见导致 EOF 的原因
- 请求体被中间件提前读取并关闭
- 使用 `io.ReadAll` 后未重置 `r.Body`
- 路由未正确绑定 `Content-Type: application/json`

---

## 5. 修改完成后的验证清单

1. `PUT /api/schedules/update/{id}` 返回 `code=0`
2. 重新请求 `GET /api/schedules/all`，修改后的课程字段正确反映
3. 前端课程列表同步显示更新结果
