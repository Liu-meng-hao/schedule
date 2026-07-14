Page({
    data: {
        app: getApp(),
        // 课表列表数据
        course_list: [
            /*{
              id: "2321",
              title: "线性代数与概率论A",
              teacher: "张老师",
              locate: "2#2201",
              week: "1-18",
              weekFrequency: "单周",
              desc: "描述信息,描述信息,描述信息,描述信息,描述信息,描述信描述信息"
            }*/
        ],
        isShowAddBtn: true,
        isAllowClick: true,
        bottomTip:"加载ing...",
        courseListRetryCount: 0,
        courseListInFlight: false
    },

    onLoad(query) {
        //判断用户权限
        this.judgeUserPower();
        dd.showLoading({ content: "加载中..." });
    },

    onShow() {
        // 权限配置可能在 onLoad 后才拉取完成，刷新按钮显示状态
        this.judgeUserPower();
        // 避免上次请求被取消导致一直处于 inFlight
        this.setData({
            courseListInFlight: false
        });
        this.getCourseList(this.getUserId());
    },

    getUserId() {
        let user = this.data.app.userInfo || {};
        return user.id || user.userid || null;
    },

    // 获取用户课程列表
    getCourseList(userid) {
        var outerThis = this;
        if (!outerThis.data.app.authToken) {
            let retryCount = outerThis.data.courseListRetryCount || 0;
            if (retryCount < 5) {
                outerThis.setData({
                    courseListRetryCount: retryCount + 1
                });
                outerThis.ensureAuthToken(function () {
                    outerThis.getCourseList(userid);
                });
            } else {
                dd.showToast({ content: "登录态未就绪，无法加载课程" });
                outerThis.setData({
                    bottomTip: "登录态未就绪"
                });
            }
            return;
        }
        if (outerThis.data.courseListInFlight) {
            return;
        }
        outerThis.setData({
            courseListInFlight: true
        });
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/schedules/all",
            method: "GET",
            dataType: "json",
            data: {
                page: 1,
                page_size: 200
            },
            headers: {
                Authorization: "Bearer " + outerThis.data.app.authToken
            },
            success: function (res) {
                outerThis.setData({
                    courseListInFlight: false
                });
                if (!outerThis.isApiSuccess(res)) {
                    let message = (res && res.data && res.data.message) || "加载课程失败";
                    dd.showToast({ content: message });
                    outerThis.setData({
                        bottomTip: "课程数据请求失败"
                    });
                    dd.hideLoading();
                    return;
                }
                let resp = res && res.data;
                let payload = resp && resp.data ? resp.data : resp;
                let list = Array.isArray(payload)
                    ? payload
                    : (payload && (payload.items || payload.list || payload.rows)) || [];
                var arr = new Array();
                for (var cour of list) {
                    let startWeek = cour.start_week || cour.c_startweek;
                    let endWeek = cour.end_week || cour.c_endweek;
                    let weekList = cour.week_list || cour.c_week_list;
                    let dayOfWeek = cour.day_of_week || cour.c_week;
                    let section = cour.section || cour.c_lesson;
                    let weekFre = outerThis.getWeekFrequencyLabel(
                        weekList,
                        cour.week_type || cour.weekType || cour.c_weektype
                    );
                    let weekStr = weekList ? String(weekList) : (startWeek && endWeek ? startWeek + "-" + endWeek : "");
                    let weekFrequencyStr = dayOfWeek && section ? "周" + dayOfWeek + "第" + section + "节 " + weekFre : "";
                    arr.push({
                        id: cour.id,
                        title: cour.course_name || cour.name || cour.c_name || "",
                        teacher: cour.teacher || cour.c_teacher || "",
                        locate: cour.location || cour.classroom || cour.c_classroom || "",
                        week: weekStr,
                        weekFrequency: weekFrequencyStr,
                        desc: cour.remark || cour.c_remark || ""
                    });
                }
                outerThis.setData({
                    course_list: arr,
                    bottomTip: arr.length ? ("共有" + arr.length + "个课程") : "暂无课程",
                });
                dd.hideLoading();
            },
            fail: function (err) {
                dd.hideLoading();
                outerThis.setData({
                    courseListInFlight: false
                });
                let isSocketClosed = err && (err.error === 12 || err.errorMsg === "Socket closed");
                if (isSocketClosed && outerThis.data.course_list.length) {
                    return;
                }
                dd.showToast({ content: "课程数据请求失败" });
                outerThis.setData({
                    bottomTip: "课程数据请求失败"
                });
            }
        });
    },

    // 课程卡片点击事件
    getCourseIdEvent(courseId) {
        var outerThis = this;
        if (this.data.isAllowClick) {
            dd.showActionSheet({
                title: "选择你想对该课程进行的操作",
                items: ["修改课程", "删除课程"],
                cancelButtonText: "取消好了",
                success: res => {
                    // 点击选择框item的索引res.index，0：修改 1删除
                    if (res.index === 0) {
                        // 判断是否有修改课程权限
                        if (outerThis.data.app.systemConfig.hasModifyCoursePower === 1) {
                            // "修改课程" 的跳转
                            dd.navigateTo({
                                url: "../subPages/addCourse/addCourse?operate=0&courseId=" + courseId
                            });
                        } else {
                            dd.showToast({ content: "禁止修改哦~" });
                        }
                    } else if (res.index === 1) {
                        // 判断是否有删除课程权限
                        if (outerThis.data.app.systemConfig.hasDeleteCoursePower === 1) {
                            dd.confirm({
                                title: "温馨提示",
                                content: "你确定删除该课程?",
                                confirmButtonText: "确定",
                                cancelButtonText: "取消",
                                success: res => {
                                    if (res.confirm) {
                                        dd.httpRequest({
                                            url: outerThis.data.app.BASE_URL + "/api/schedules/delete/" + courseId,
                                            method: "DELETE",
                                            dataType: "json",
                                            headers: {
                                                Authorization: "Bearer " + outerThis.data.app.authToken
                                            },
                                            success: res => {
                                                var newArr = outerThis.data.course_list.filter(
                                                    item => item.id !== courseId
                                                );
                                                dd.showToast({ content: "删除成功" });
                                                this.setData({
                                                    course_list: newArr
                                                });
                                            },
                                            fail: err => {
                                                dd.showToast({ content: "删除失败" });
                                            }
                                        });
                                    }
                                }
                            });
                        } else {
                            dd.showToast({ content: "禁止删除哦~" });
                        }
                    }
                }
            });
        }
    },

    // "添加课程"按钮事件
    addCourseEvent(event) {
        // 点击"添加课程" 按钮跳转
        dd.navigateTo({
            url: "../subPages/addCourse/addCourse?operate=1"
        });
    },

    // 判断用户权限
    judgeUserPower() {
        let sysCfg = this.data.app.systemConfig;
        if (sysCfg.hasModifyCoursePower === 0 && sysCfg.hasDeleteCoursePower === 0) {
            this.setData({
                isAllowClick: false,
            });
        }
        // 新接口未提供添加课程权限开关，默认所有用户可见
        this.setData({
            isShowAddBtn: true
        });
    },

    getWeekFrequencyLabel(weekListStr, weekType) {
        if (weekType === 1) {
            return "单";
        }
        if (weekType === 2) {
            return "双";
        }
        if (!weekListStr) {
            return "单双";
        }
        let weeks = String(weekListStr)
            .split(",")
            .map(item => parseInt(item, 10))
            .filter(item => Number.isFinite(item));
        if (!weeks.length) {
            return "单双";
        }
        let allOdd = weeks.every(item => item % 2 === 1);
        let allEven = weeks.every(item => item % 2 === 0);
        if (allOdd) {
            return "单";
        }
        if (allEven) {
            return "双";
        }
        return "单双";
    },

    isApiSuccess(res) {
        if (res && res.data && typeof res.data.code !== "undefined") {
            return res.data.code === 0 || res.data.code === 200;
        }
        if (res && res.data && (res.data.code === 0 || res.data.code === 200)) {
            return true;
        }
        if (res && res.status === 200 && res.data) {
            return true;
        }
        return false;
    },

    ensureAuthToken(onReady) {
        let app = this.data.app;
        if (app.authToken) {
            if (onReady) onReady();
            return;
        }
        dd.getStorage({
            key: app.TOKEN_STORAGE_KEY,
            success: res => {
                app.authToken = res.data || "";
                if (onReady) onReady();
            },
            fail: () => {
                if (onReady) onReady();
            }
        });
    }
});
