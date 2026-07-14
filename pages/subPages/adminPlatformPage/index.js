Page({
    data: {
        app: getApp(),
        hasAddCoursePower: true,
        hasDeleteCoursePower: true,
        hasModifyCoursePower: true,
        canImportFromOther: true,
        isShowAdminList: false
    },
    onLoad() {
        let outerThis = this;
        this.setData({
            hasAddCoursePower: this.data.app.systemConfig.hasAddCoursePower,
            hasModifyCoursePower: this.data.app.systemConfig.hasModifyCoursePower,
            hasDeleteCoursePower: this.data.app.systemConfig.hasDeleteCoursePower,
            canImportFromOther: this.data.app.systemConfig.canImportFromOther,
            isShowAdminList: this.data.app.userInfo.ut_type > 1
        });
    },

    // 添加课程权限switch改变事件
    addCoursePowerOnChange(e) {
        //console.log("admin addCoursePowerOnChange:", e.detail);
        const previous = this.data.hasAddCoursePower;
        const next = !previous;
        this.setData({
            hasAddCoursePower: next
        });
        this.data.app.systemConfig.hasAddCoursePower = next ? 1 : 0;
        dd.showToast({
            content: (next ? "开启" : "关闭") + "添加课程权限"
        });

    },

    // 修改课程权限switch改变事件
    modifyCoursePowerOnChange() {
        const previous = this.data.hasModifyCoursePower;
        const next = !previous;
        this.setData({
            hasModifyCoursePower: next
        });
        this.data.app.systemConfig.hasModifyCoursePower = next ? 1 : 0;
        dd.showToast({
            content: (next ? "开启" : "关闭") + "修改课程权限"
        });
    },

    // 删除课程权限switch改变事件
    deleteCoursePowerOnChange() {
        const previous = this.data.hasDeleteCoursePower;
        const next = !previous;
        this.setData({
            hasDeleteCoursePower: next
        });
        this.data.app.systemConfig.hasDeleteCoursePower = next ? 1 : 0;
        dd.showToast({
            content: (next ? "开启" : "关闭") + "删除课程权限"
        });
    },

    // 导入他人课程权限switch改变事件
    inputOtherCourseOnChange() {
        const previous = this.data.canImportFromOther;
        const next = !previous;
        this.setData({
            canImportFromOther: next
        });
        this.data.app.systemConfig.canImportFromOther = next ? 1 : 0;
        dd.showToast({
            content: (next ? "开启" : "关闭") + "导入他人课程权限"
        });
    },

    // 用户管理list-item跳转点击事件
    onUserManagerClickEvent() {
        dd.navigateTo({
            url: "/pages/subPages/userManager/index"
        });
    },

    // 用户考勤管理list-item跳转点击事件
    onUserAttendanceStatusEvent() {
        dd.navigateTo({
            url: "/pages/subPages/userAttendanceStatusPage/index"
        });
    },

    // 用户休息日查看（管理员）
    onRestDayUsersEvent() {
        dd.navigateTo({
            url: "/pages/subPages/restDayUsers/index"
        });
    },

    // 同步所有用户信息list-item点击事件
    onSyncSysUserEvent() {
        const runSync = (offset, total) => {
            dd.httpRequest({
                url: this.data.app.BASE_URL + "/api/admin/users/sync_all",
                method: "POST",
                dataType: "json",
                data: JSON.stringify({
                    limit: 200,
                    offset: offset
                }),
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + (this.data.app.authToken || "")
                },
                success: res => {
                    const payload = res && res.data;
                    const ok = payload && payload.code === 0;
                    if (!ok) {
                        dd.hideLoading();
                        dd.showToast({ content: (payload && payload.message) || "同步失败，请重试" });
                        return;
                    }
                    const data = payload.data || {};
                    const requested = Number.isFinite(data.total_requested) ? data.total_requested : 0;
                    const success = Number.isFinite(data.success) ? data.success : 0;
                    const failed = Number.isFinite(data.failed_count) ? data.failed_count : 0;
                    const totalAcc = {
                        requested: total.requested + requested,
                        success: total.success + success,
                        failed: total.failed + failed
                    };
                    if (data.has_more) {
                        runSync(Number.isFinite(data.next_offset) ? data.next_offset : (offset + 200), totalAcc);
                        return;
                    }
                    dd.hideLoading();
                    dd.showToast({
                        content: "同步完成：" + totalAcc.success + " 成功，" + totalAcc.failed + " 失败",
                        duration: 2000
                    });
                },
                fail: () => {
                    dd.hideLoading();
                    dd.showToast({ content: "同步失败，请重试" });
                }
            });
        };
        dd.confirm({
            title: '温馨提示',
            content: '你确定同步所有用户信息吗？',
            confirmButtonText: '同步',
            cancelButtonText: '取消',
            success: (result) => {
                if (result.confirm) {
                    dd.showLoading({ content: "同步中..." });
                    runSync(0, { requested: 0, success: 0, failed: 0 });
                }
            },
        });
    },

    // 同步部门
    onSyncDepartmentEvent() {
        dd.confirm({
            title: '温馨提示',
            content: '你确定同步部门吗？',
            confirmButtonText: '同步',
            cancelButtonText: '取消',
            success: (result) => {
                if (result.confirm) {
                    dd.showLoading({ content: "同步中..." });
                    dd.httpRequest({
                        url: this.data.app.BASE_URL + "/api/admin/departments/sync",
                        method: "POST",
                        dataType: "json",
                        headers: {
                            Authorization: "Bearer " + (this.data.app.authToken || "")
                        },
                        success: res => {
                            dd.hideLoading();
                            dd.showToast({ content: "部门数据同步成功" });
                        },
                        fail: err => {
                            dd.hideLoading();
                            dd.showToast({ content: "同步失败，请重试" });
                        }
                    });
                }
            },
        });
    },

    // 删除部门（弹窗确认）
    onDeleteDepartmentEvent() {
        dd.navigateTo({
            url: "/pages/subPages/deleteDepartmentPage/index"
        });
    },

    // 部门考勤显示管理
    onDeptAttendanceStatusEvent() {
        dd.navigateTo({
            url: "/pages/subPages/departmentAttendanceStatusPage/index"
        });
    },

    // 管理员管理点击事件
    onAdminManagementEvent() {
        dd.navigateTo({
            url: "/pages/subPages/adminUserManagementPage/index"
        });
    }

});
