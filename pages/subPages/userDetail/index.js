Page({
    data: {
        app: getApp(),
        userid: null,
        week: null,
        baseInfoData: null,
        isShowProgress: false,
        mainValues: null,
        lessonTimes: [],
        month: null,
        days: [],
        isOtherUser: false,
        //------back-forward-button-group ----------
        maxValue: 20,
        minValue: 1,
        nowWeek: null,
        //------------------------------------------
    },

    onLoad(query) {
        let outerThis = this;
        dd.showLoading({ content: "加载中..." });
        var weekNum = parseInt(query.week, 10);
        if (!Number.isFinite(weekNum) || weekNum < 1) {
            weekNum = 1;
        }
        this.setData({
            userid: query.userid,
            week: weekNum,
        });

        // 设置当前周
        this.data.app.getNowWeekRequest((nowWeek) => {
            outerThis.setData({
                nowWeek: nowWeek
            });
        });

        this.data.app.getLessonTimesRequest((lessonTimes) => {
            outerThis.setData({
                lessonTimes: lessonTimes
            });
        });
        this.data.app.getMonthAndDaysRequest(weekNum, (month, days) => {
            outerThis.setData({
                month: month,
                days: days
            });
        });

        // 请求数据（用 query.userid 避免 setData 未完成时 this.data.userid 仍为空）
        this.loadUserInfo();
        this.getMyScheduleData(weekNum, query.userid);
    },

    // 加载用户信息
    loadUserInfo() {
        var outerThis = this;
        // console.log("userInfo ", d);
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/users/" + outerThis.data.userid,
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + outerThis.data.app.authToken
            },
            success: res => {
                let payload = res && res.data && res.data.data;
                let d = payload && payload.user ? payload.user : payload;
                if (d) {
                    let info = {
                        name: d.name || d.u_name || "",
                        dept: outerThis.getDeptDisplay(d),
                        classroom: d.location || d.u_location || "",
                        institute: d.institute || d.u_institute || "",
                        major: d.major || d.u_major || "",
                        class: d.class || d.u_class || "",
                        stuId: d.stu_id || d.u_stuid || "",
                        sex: d.sex != null ? (d.sex === 0 ? "男" : "女") : (d.u_sex === 0 ? "男" : "女"),
                        phone: d.phone || d.u_phone || ""
                    };
                    let me = outerThis.data.app.userInfo || {};
                    let meId = String(me.id != null ? me.id : (me.userid != null ? me.userid : ""));
                    let pageId = String(outerThis.data.userid != null ? outerThis.data.userid : "");
                    let isOther = pageId && meId && pageId !== meId;
                    outerThis.setData({
                        baseInfoData: info,
                        isOtherUser: isOther,
                    });
                    dd.hideLoading();
                } else {
                    dd.showToast({ content: "查询用户信息有误" });
                }
            }
        });


    },

    // 获取我的课表数据（兼容新接口 data.items / data.data / data 结构，并始终关闭 loading）
    // 查看他人详情时需传 user_id，后端需支持按 user_id 返回该用户的周课表
    getMyScheduleData(week, userid) {
        let outerThis = this;
        var weekNum = parseInt(week, 10);
        if (!Number.isFinite(weekNum) || weekNum < 1) {
            weekNum = 1;
        }
        let requestData = { week: weekNum };
        if (userid != null && userid !== "") {
            requestData.user_id = userid;
        }
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/schedules/week",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + outerThis.data.app.authToken
            },
            data: requestData,
            success: res => {
                let body = res && res.data;
                if (body && body.code !== undefined && body.code !== 0) {
                    let msg = body.message || body.msg || "获取课表失败";
                    if (outerThis.data.app && outerThis.data.app.IS_PRINT_LOG) {
                        console.log("[userDetail] 课表接口返回非成功", body.code, msg, "userid:", userid);
                    }
                    dd.showToast({ content: msg, duration: 3000 });
                    return;
                }
                let payload = body && (body.data != null ? body.data : (Array.isArray(body) ? body : null));
                let list = [];
                if (Array.isArray(payload)) {
                    list = payload;
                } else if (payload) {
                    let raw = payload.items || payload.data || payload.list || payload;
                    list = Array.isArray(raw) ? raw : [];
                }
                let tableArr = [
                    [
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", }
                    ],
                    [
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", }
                    ],
                    [
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", }
                    ],
                    [
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", }
                    ],
                    [
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", },
                        { top: "", mid: "", bottom: "", }
                    ]
                ];
                list.forEach((item) => {
                    let section = item.section != null && item.section !== "" ? item.section : (item.c_lesson != null && item.c_lesson !== "" ? item.c_lesson : item.lesson);
                    let dayOfWeek = item.day_of_week != null && item.day_of_week !== "" ? item.day_of_week : (item.c_week != null && item.c_week !== "" ? item.c_week : item.week);
                    if (section == null || section === "" || dayOfWeek == null || dayOfWeek === "") {
                        return;
                    }
                    let rowIndex = parseInt(section, 10);
                    let colIndex = parseInt(dayOfWeek, 10);
                    if (isNaN(rowIndex) || isNaN(colIndex)) return;
                    rowIndex = rowIndex <= 0 ? 0 : rowIndex - 1;
                    colIndex = colIndex <= 0 ? 0 : colIndex - 1;
                    var row = tableArr[rowIndex];
                    if (row && row[colIndex]) {
                        row[colIndex].top = item.course_name || item.c_name || item.name || "";
                        row[colIndex].mid = item.teacher || item.c_teacher || "";
                        row[colIndex].bottom = item.location || item.classroom || item.c_classroom || "";
                    }
                });
                outerThis.setData({
                    mainValues: tableArr,
                });
            },
            fail: err => {
                console.log("schedule [js] 获取课表数据失败", week, userid, err);
                dd.showToast({ content: "获取课表失败，请稍后重试", duration: 2000 });
            },
            complete: () => {
                dd.hideLoading();
            }
        });
    },

    // 从他人详情页跳转到导入页，并带上该用户 id/姓名，用于「导入ta的课表」
    onImportTaScheduleEvent() {
        let userid = this.data.userid;
        let name = (this.data.baseInfoData && this.data.baseInfoData.name) || "Ta";
        dd.navigateTo({
            url: "/pages/subPages/inputFromOtherUserCourse/index?userId=" + encodeURIComponent(String(userid)) + "&userName=" + encodeURIComponent(name)
        });
    },

    getDeptDisplay(user) {
        let deptName = user && (user.dept_name || user.dept || user.department || user.group);
        if (deptName) {
            return deptName;
        }
        let depts = user && user.departments;
        if (Array.isArray(depts) && depts.length) {
            let names = depts.map(item => item && (item.name || item.dname || item.dept_name)).filter(Boolean);
            if (names.length) {
                return names.length > 1 ? (names[0] + "等") : names[0];
            }
        }
        let deptIds = user && user.dept_ids;
        if (Array.isArray(deptIds) && deptIds.length) {
            let deptList = (this.data.app && this.data.app.systemConfig && this.data.app.systemConfig.departmentList) || [];
            let nameList = deptIds.map(id => {
                let match = deptList.find(item => String(item.did) === String(id));
                return match && match.dname;
            }).filter(Boolean);
            if (nameList.length) {
                return nameList.length > 1 ? (nameList[0] + "等") : nameList[0];
            }
            return "已绑定部门";
        }
        return "部门";
    },


    onPreviousEvent(week) {
        dd.showLoading({ content: "加载中..." })
        this.getMyScheduleData(week, this.data.userid);
        this.setData({
            week: week
        });

         this.data.app.getMonthAndDaysRequest(week, (month, days) => {
            // console.log("课表页面获取的 月份 days：", month, days);
            this.setData({
                month: month,
                days: days
            });
        });

        if(week===this.data.minValue){
            dd.showToast({content:"已到第一周"});
        }
    },
    onNowEvent(week) {
             this.data.app.getMonthAndDaysRequest(week, (month, days) => {
            // console.log("课表页面获取的 月份 days：", month, days);
            this.setData({
                month: month,
                days: days
            });
        });
        if(this.data.week===this.data.nowWeek){
            dd.showToast({content:"已是当前周"});
            return;
        }
        dd.showLoading({ content: "加载中..." })
        this.getMyScheduleData(week, this.data.userid);
        this.setData({
            week: week
        });
    },
    onNextEvent(week) {
      this.data.app.getMonthAndDaysRequest(week, (month, days) => {
            // console.log("课表页面获取的 月份 days：", month, days);
            this.setData({
                month: month,
                days: days
            });
        });
        dd.showLoading({ content: "加载中..." })
        this.getMyScheduleData(week, this.data.userid);
        this.setData({
            week: week
        });
        if(week===this.data.maxValue){
            dd.showToast({content:"已到最后周"});
        }
    }
});
