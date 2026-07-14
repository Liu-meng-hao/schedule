Page({
    data: {
        app: getApp(),
        // 用户头像部分数据
        lastSyncTime: "",
        userType: "",
        avatar: "",
        // 基本信息表格数据
        baseInfoData: {
            name: " ",
            dept: " ",
            phone: " ",
            identity: " "
        },
        isAdmin: false,
        isSuperAdmin: false,
        // 个人休息日：null = 未设置
        restDay: null,
        restDayLoading: false,
        restDaySaving: false,
    },

    onLoad() {
        this.loadUserInfo();
    },

    onShow() {
        this.fetchMyRestDay();
    },

    loadUserInfo() {
        dd.showLoading({ content: "加载中..." });
        let outerThis = this;
        let d = this.data.app.userInfo;
        this.setData({
            userType: "",
            baseInfoData: {
                name: " ",
                dept: " ",
                phone: " ",
                identity: " "
            }
        });
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/users/me",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + outerThis.data.app.authToken
            },
            success: res => {
                let payload = res && res.data && res.data.data;
                let user = payload && payload.user ? payload.user : payload;
                if (user) {
                    outerThis.data.app.userInfo = user;
                    dd.setStorage({
                        key: outerThis.data.app.USER_STORAGE_KEY,
                        data: user
                    });
                    outerThis.applyUserInfo(user);
                }
                dd.hideLoading();
            },
            fail: () => {
                dd.hideLoading();
            }
        });
        return;
    },

    applyUserInfo(user) {
        let d = user || {};
        let role = d.role != null ? d.role : d.ut_type;

        let type = "普通用户";
        if (typeof role === "string") {
            if (role.indexOf("超级") !== -1) {
                type = "超级管理员";
            } else if (role.indexOf("管理员") !== -1) {
                type = "管理员";
            }
        } else if (role === 1) {
            type = "管理员";
        } else if (role === 2) {
            type = "超级管理员";
        }

        let info = {
            name: d.name || d.u_name || "",
            dept: this.getDeptDisplay(d),
            phone: d.phone || d.u_phone || "",
            identity: type
        };
        let date = new Date(d.updated_at || d.u_update || Date.now());
        let y = date.getFullYear(),
            m = date.getMonth() + 1,
            day = date.getDate(),
            h = date.getHours(),
            min = date.getMinutes();
        let syncTime = y + "年" + m + "月" + day + "日 " + h + "时" + min + "分";

        const isAdmin = (typeof role === "string" ? role.indexOf("管理员") !== -1 : Number(role) > 0);
        const isSuperAdmin = (typeof role === "string" ? (role === "2" || role.indexOf("超级") !== -1) : Number(role) === 2);
        this.setData({
            lastSyncTime: syncTime,
            userType: type,
            avatar: d.avatar || d.u_avatar || "",
            baseInfoData: info,
            isAdmin,
            isSuperAdmin
        });
    },

    // ===== 个人休息日 =====
    fetchMyRestDay() {
        const app = this.data.app;
        if (!app || !app.authToken) return;
        this.setData({ restDayLoading: true });
        const outerThis = this;
        dd.httpRequest({
            url: app.BASE_URL + "/api/rest-day/mine",
            method: "GET",
            dataType: "json",
            headers: { Authorization: "Bearer " + app.authToken },
            success(res) {
                const body = res && res.data;
                if (!body || body.code !== 0 || !body.data) {
                    outerThis.setData({ restDay: null });
                    return;
                }
                const data = body.data || {};
                if (!data.day_of_week || data.day_of_week === 0) {
                    outerThis.setData({ restDay: null });
                } else {
                    outerThis.setData({
                        restDay: {
                            day_of_week: data.day_of_week,
                            day_name: data.day_name || ("周" + data.day_of_week)
                        }
                    });
                }
            },
            fail() {
                outerThis.setData({ restDay: null });
            },
            complete() {
                outerThis.setData({ restDayLoading: false });
            }
        });
    },

    onRestDayClick() {
        const outerThis = this;
        const options = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
        const hasRestDay = !!(this.data.restDay && this.data.restDay.day_of_week);
        if (hasRestDay) {
            options.push("取消休息日");
        }
        dd.showActionSheet({
            title: "设置每周休息日",
            items: options,
            cancelButtonText: "取消",
            success(res) {
                const index = res.index;
                if (index < 0 || index == null) return;
                if (hasRestDay && index === options.length - 1) {
                    outerThis.clearMyRestDay();
                } else if (index >= 0 && index <= 6) {
                    outerThis.setMyRestDay(index + 1);
                }
            }
        });
    },

    setMyRestDay(day_of_week) {
        const app = this.data.app;
        if (!app || !app.authToken) return;
        if (this.data.restDaySaving) return;
        if (!Number.isFinite(day_of_week) || day_of_week < 1 || day_of_week > 7) return;
        this.setData({ restDaySaving: true });
        const outerThis = this;
        dd.httpRequest({
            url: app.BASE_URL + "/api/rest-day/mine",
            method: "POST",
            dataType: "json",
            data: JSON.stringify({ day_of_week }),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + app.authToken
            },
            success(res) {
                const body = res && res.data;
                if (!body || body.code !== 0 || !body.data) {
                    dd.showToast({ content: (body && body.message) || "设置休息日失败" });
                    return;
                }
                const data = body.data || {};
                outerThis.setData({
                    restDay: {
                        day_of_week: data.day_of_week,
                        day_name: data.day_name || ("周" + data.day_of_week)
                    }
                });
                dd.showToast({ content: "休息日已更新为 " + (data.day_name || ("周" + data.day_of_week)) });
            },
            fail() {
                dd.showToast({ content: "设置休息日失败，请稍后重试" });
            },
            complete() {
                outerThis.setData({ restDaySaving: false });
            }
        });
    },

    clearMyRestDay() {
        const app = this.data.app;
        if (!app || !app.authToken) return;
        if (this.data.restDaySaving) return;
        this.setData({ restDaySaving: true });
        const outerThis = this;
        dd.httpRequest({
            url: app.BASE_URL + "/api/rest-day/mine",
            method: "DELETE",
            dataType: "json",
            headers: { Authorization: "Bearer " + app.authToken },
            success(res) {
                const body = res && res.data;
                if (!body || body.code !== 0) {
                    dd.showToast({ content: (body && body.message) || "取消休息日失败" });
                    return;
                }
                outerThis.setData({ restDay: null });
                dd.showToast({ content: "已取消休息日" });
            },
            fail() {
                dd.showToast({ content: "取消休息日失败，请稍后重试" });
            },
            complete() {
                outerThis.setData({ restDaySaving: false });
            }
        });
    },

    getDeptDisplay(user) {
        let deptName = user && (user.dept_name || user.dept || user.department || user.group);
        if (deptName) {
            return deptName;
        }
        let depts = user && user.departments;
        if (Array.isArray(depts) && depts.length) {
            let names = depts.map(item => item && item.name).filter(Boolean);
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

    // 同步信息按钮事件    
    syncUserDataEvent(event) {
        let outerThis = this;
        dd.confirm({
            title: '温馨提示',
            content: '同步信息将读取你钉钉设置的数据，过程需要一点点时间请勿中断！',
            confirmButtonText: '进行同步',
            cancelButtonText: '取消好了',
            success: (result) => {
                if (result.confirm) {
                    dd.showLoading({ content: "数据同步中..." });
                    dd.httpRequest({
                        url: outerThis.data.app.BASE_URL + "/api/users/refresh",
                        method: "POST",
                        dataType: "json",
                        headers: {
                            Authorization: "Bearer " + outerThis.data.app.authToken
                        },
                        success: res => {
                            let payload = res && res.data && res.data.data;
                            if (payload) {
                                outerThis.data.app.userInfo = payload;
                                dd.setStorage({
                                    key: "userInfo",
                                    data: payload,
                                    success: function () {
                                        outerThis.loadUserInfo();
                                        dd.hideLoading();
                                        dd.showToast({ content: "同步数据完成" });
                                    }
                                });
                            } else {
                                dd.hideLoading();
                            }
                        },
                        fail: err => {
                            // console.log("同步数据失败");
                            dd.showToast({content:"同步数据失败"});
                            dd.hideLoading();
                        },
                    });
                }
            }
        });
    },

    // 导入他人课表：进入搜索页，搜索后点击目标用户，确认即可导入
    inputFromOtherEvent() {
        if (this.data.app.systemConfig.canImportFromOther === 1) {
            dd.navigateTo({
                url: '/pages/operate/index?from=import'
            });
        } else {
            dd.showToast({ content: "暂时还不允许导入哦~" });
        }
    },

    // 导入课表文件：进入仅含上传文件的页面
    inputFromFileEvent() {
        if (this.data.app.systemConfig.canImportFromOther === 1) {
            dd.navigateTo({
                url: '/pages/subPages/inputFromOtherUserCourse/index?mode=fileOnly'
            });
        } else {
            dd.showToast({ content: "暂时还不允许导入哦~" });
        }
    },

    //进入管理员界面按钮事件
    onClickedAdminEvent() {
        dd.navigateTo({
            url: '/pages/subPages/adminPlatformPage/index'
        });
    },

    // 管理员管理（仅超级管理员可见）
    onClickedAddAdminEvent() {
        dd.navigateTo({
            url: "/pages/subPages/addAdminPage/index"
        });
    },

    //小程序说明按钮事件
    onClickDocEvent() {
        dd.navigateTo({
            url: "/pages/subPages/miniProgramDocumentPage/index"
        });
    },
});
