Page({
    data: {
        app: getApp(),
        // 周数选择模块数据
        weeks: [
            "第1周",
            "第2周",
            "第3周",
            "第4周",
            "第5周",
            "第6周",
            "第7周",
            "第8周",
            "第9周",
            "第10周",
            "第11周",
            "第12周",
            "第13周",
            "第14周",
            "第15周",
            "第16周",
            "第17周",
            "第18周",
            "第19周",
            "第20周"
        ],
        weekFrequency: ["单双周", "单周", "双周"],
        //开始周、结束周、周频率
        weekValues: [0, 0, 0],

        // 周几 第几节课选择模块数据
        lectureValues: [0, 0],
        which_week: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
        which_lec: ["第一大节", "第二大节", "第三大节", "第四大节", "第五大节"],
        // 页面交互数据
        operateType: 0, // 0:添加课程, 1:修改课程
        page_title: "", // 页标题
        courseName: "",
        teacher: "",
        location: "",
        courseRemark: "",
        executeButtonName: "",
        courseId: "",
    },

    onLoad(query) {
        var outerThis = this;

        this.setData({
            operateType: query.operate,
        });

        //判断页面是添加课程还是修改课程
        if (this.data.operateType == 0) {
            this.setData({
                page_title: "修改课程",
                executeButtonName: "修改",
                courseId: query.courseId
            });
            dd.httpRequest({
                url: outerThis.data.app.BASE_URL + "/api/schedules/" + query.courseId,
                method: "GET",
                dataType: "json",
                headers: {
                    Authorization: "Bearer " + outerThis.data.app.authToken
                },
                success: function (res) {
                    if (outerThis.isApiSuccess(res) && res.data && res.data.data) {
                        var d = res.data.data;
                        let parsedWeekValues = outerThis.parseWeekList(d.week_list);
                        outerThis.setData({
                            courseName: d.course_name || "",
                            teacher: d.teacher || "",
                            location: d.location || "",
                            weekValues: parsedWeekValues,
                            lectureValues: [parseInt(d.day_of_week, 10) - 1, parseInt(d.section, 10) - 1],
                            courseRemark: ""
                        });
                    } else {
                        dd.showToast({ content: "课程信息加载失败" });
                    }
                },
                fail: function (res) {
                    dd.showToast({ content: "课程信息加载失败" });
                }
            });
        } else if (this.data.operateType == 1) {
            this.setData({
                page_title: "添加课程",
                executeButtonName: "添加"
            });
        }
    },

    // picker 周发生变化事件
    onChange_week(e) {
        console.log(e.detail.value);
        var start = e.detail.value[0];
        var end = e.detail.value[1];
        var freq = e.detail.value[2];
        if (start !== this.data.weekValues[0] && start > end) {
            end = start;
        }
        if (end !== this.data.weekValues[1] && end < start) {
            start = end;
        }
        this.setData({
            weekValues: [start, end, freq]
        });
    },

    // 上课时间发生变化事件
    onChange_lec(e) {
        this.setData({
            lectureValues: e.detail.value
        });
    },

    // 课程名称发生变化事件
    onInput_courseName(event) {
        // console.log("operate  .js  input value:" + event.detail.value);
        this.setData({
            courseName: event.detail.value
        });
    },

    // 课程授课教师发生变化事件
    onInput_teacher(event) {
        // console.log("operate  .js  input value:" + event.detail.value);
        this.setData({
            teacher: event.detail.value
        });
    },

    onInput_location(event) {
        // console.log("operate  .js  input value:" + event.detail.value);
        this.setData({
            location: event.detail.value
        });
    },

    // 课程备注多行输入发生变化事件
    textareaInputEvent(event) {
        this.setData({
            courseRemark: event.detail.value
        });
    },

    // 重置按钮点击事件
    resetCourseEvent(event) {
        this.setData({
            courseName: "",
            teacher: "",
            location: "",
            weekValues: [0, 0, 0],
            lectureValues: [0, 0],
            courseRemark: ""
        });
    },

    // 添加/修改 按钮点击事件
    executeCourseEvent(event) {
        var outerThis = this;
        if (outerThis.data.courseName !== "" && outerThis.data.teacher !== "" && outerThis.data.location !== "") {
            if (parseInt(this.data.operateType) === 0) {
                //修改操作/更新课程
                let weekList = outerThis.buildWeekList();
                dd.httpRequest({
                    url: outerThis.data.app.BASE_URL + "/api/schedules/update/" + outerThis.data.courseId,
                    method: "POST",
                    dataType: "json",
                    contentType: "application/json",
                    headers: {
                        Authorization: "Bearer " + outerThis.data.app.authToken,
                        "Content-Type": "application/json"
                    },
                    data: JSON.stringify({
                        course_name: outerThis.data.courseName,
                        teacher: outerThis.data.teacher,
                        location: outerThis.data.location,
                        day_of_week: outerThis.data.lectureValues[0] + 1,
                        section: outerThis.data.lectureValues[1] + 1,
                        week_list: weekList
                    }),
                    success: function (res) {
                        if (outerThis.isApiSuccess(res)) {
                            dd.showToast({ content: "修改成功" });
                            outerThis.data.app.scheduleNeedsRefresh = true;
                            dd.navigateBack({
                                delta: 1
                            });
                        } else {
                            dd.showToast({ content: (res.data && res.data.message) || "修改失败" });
                        }
                    },
                    fail: function (res) {
                        dd.showToast({ content: "修改失败" });
                    }
                });
            } else if (parseInt(this.data.operateType) == 1) {
                // 添加课程请求
                let weekList = outerThis.buildWeekList();
                let newCourse = {
                    course_name: outerThis.data.courseName,
                    teacher: outerThis.data.teacher,
                    location: outerThis.data.location,
                    day_of_week: outerThis.data.lectureValues[0] + 1,
                    section: outerThis.data.lectureValues[1] + 1,
                    week_list: weekList
                };
                outerThis.checkScheduleConflict(newCourse, function (conflictMessage) {
                    if (conflictMessage) {
                        dd.showToast({ content: conflictMessage });
                        return;
                    }
                    dd.httpRequest({
                        url: outerThis.data.app.BASE_URL + "/api/schedules/create",
                        method: "POST",
                        dataType: "json",
                        headers: {
                            Authorization: "Bearer " + outerThis.data.app.authToken,
                            "Content-Type": "application/json"
                        },
                        data: JSON.stringify(newCourse),
                        success: function (res) {
                            if (outerThis.isApiSuccess(res)) {
                                outerThis.data.app.scheduleNeedsRefresh = true;
                                dd.showToast({ content: "添加成功,可以继续添加", });
                                outerThis.resetCourseEvent();
                            } else {
                                dd.showToast({ content: (res.data && res.data.message) || "添加失败" });
                            }

                        },
                        fail: function (res) {
                            dd.showToast({ content: "添加失败" });
                        }
                    });
                });
            }
        } else {
            dd.showToast({ content: "存在空文本输入框" });
        }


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

    buildWeekList() {
        let start = this.data.weekValues[0] + 1;
        let end = this.data.weekValues[1] + 1;
        let freq = this.data.weekValues[2]; // 0=单双周(全选),1=单周,2=双周
        let list = [];
        for (let i = start; i <= end; i++) {
            if (freq === 1 && i % 2 === 0) {
                continue;
            }
            if (freq === 2 && i % 2 !== 0) {
                continue;
            }
            list.push(i);
        }
        return list.join(",");
    },

    parseWeekList(weekListStr) {
        if (!weekListStr) {
            return [0, 0, 0];
        }
        let weeks = weekListStr
            .split(",")
            .map(item => parseInt(item, 10))
            .filter(item => Number.isFinite(item))
            .sort((a, b) => a - b);
        if (!weeks.length) {
            return [0, 0, 0];
        }
        let start = weeks[0] - 1;
        let end = weeks[weeks.length - 1] - 1;
        let allOdd = weeks.every(item => item % 2 === 1);
        let allEven = weeks.every(item => item % 2 === 0);
        let freq = 0;
        if (allOdd) {
            freq = 1;
        } else if (allEven) {
            freq = 2;
        }
        return [start, end, freq];
    },

    refreshCourseListOnReturn() {},

    checkScheduleConflict(newCourse, callback) {
        let outerThis = this;
        outerThis.fetchScheduleItems(function (list) {
            if (!Array.isArray(list) || !list.length) {
                callback("");
                return;
            }
            let newWeekSet = outerThis.toWeekSet(newCourse.week_list);
            if (!newWeekSet.size) {
                callback("");
                return;
            }
            let conflict = list.find(item => {
                let dayOfWeek = item.day_of_week || item.c_week;
                let section = item.section || item.c_lesson;
                if (dayOfWeek !== newCourse.day_of_week || section !== newCourse.section) {
                    return false;
                }
                let existingWeekSet = outerThis.toWeekSet(item.week_list || item.c_week_list);
                return outerThis.hasWeekIntersection(newWeekSet, existingWeekSet);
            });
            if (conflict) {
                let conflictName = conflict.course_name || conflict.c_name || "课程";
                callback("与课程“" + conflictName + "”冲突，请修改时间");
                return;
            }
            callback("");
        });
    },

    fetchScheduleItems(callback) {
        let outerThis = this;
        if (!outerThis.data.app.authToken) {
            callback([]);
            return;
        }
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
                let payload = res && res.data && res.data.data;
                let list = Array.isArray(payload)
                    ? payload
                    : (payload && (payload.items || payload.list || payload.rows)) || [];
                callback(list);
            },
            fail: function () {
                callback([]);
            }
        });
    },

    toWeekSet(weekListStr) {
        let set = new Set();
        if (!weekListStr) {
            return set;
        }
        String(weekListStr)
            .split(",")
            .map(item => parseInt(item, 10))
            .filter(item => Number.isFinite(item))
            .forEach(item => set.add(item));
        return set;
    },

    hasWeekIntersection(setA, setB) {
        if (!setA || !setB || setA.size === 0 || setB.size === 0) {
            return false;
        }
        for (let val of setA) {
            if (setB.has(val)) {
                return true;
            }
        }
        return false;
    }
});
