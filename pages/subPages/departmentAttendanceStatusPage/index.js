Page({
    data: {
        app: getApp(),
        deptList: [],
        footerContent: ""
    },

    parseAttendanceEnabled(item) {
        const statusValue = item && item.status != null
            ? item.status
            : (item && item.attendance_status != null
                ? item.attendance_status
                : (item && item.attendance_enabled != null
                    ? item.attendance_enabled
                    : (item ? item.enable_attendance : null)));
        if (statusValue == null) return true;
        const statusStr = String(statusValue).toLowerCase();
        return statusValue === 1 || statusValue === true || statusStr === "1" || statusStr === "true";
    },

    updateGlobalDeptVisibility(mapped) {
        if (!this.data.app) return;
        if (!this.data.app.systemConfig) this.data.app.systemConfig = {};
        const list = (mapped || []).map(item => ({
            did: item.id,
            dname: item.name,
            parent_id: item.parent_id != null ? item.parent_id : null,
            attendanceVisible: !!item.attendanceEnabled
        }));
        this.data.app.systemConfig.departmentList = list;
        this.data.app.systemConfig.hiddenDeptIdsForAttendance = list
            .filter(d => d.attendanceVisible === false)
            .map(d => String(d.did));
        try {
            dd.setStorageSync("attendanceDepartmentListCache", list);
        } catch (e) {}
    },

    onLoad() {
        this.fetchDepartments();
    },

    onShow() {
        this.fetchDepartments();
    },

    fetchDepartments() {
        dd.showLoading({ content: "加载中..." });
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/departments",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + (this.data.app.authToken || "")
            },
            success: res => {
                dd.hideLoading();
                const payload = res && res.data;
                if (!payload || payload.code !== 0 || !payload.data) {
                    this.setData({ footerContent: "暂无部门数据" });
                    return;
                }
                const data = payload.data;
                const list = Array.isArray(data) ? data : (data.items || data.list || []);
                const mapped = list.map(item => ({
                    id: item.dept_id != null ? item.dept_id : item.id,
                    name: item.name || item.dept_name || item.d_name || "",
                    parent_id: item.parent_id,
                    attendanceEnabled: this.parseAttendanceEnabled(item)
                })).filter(item => item.id != null && item.name);
                this.updateGlobalDeptVisibility(mapped);
                this.setData({
                    deptList: mapped,
                    footerContent: mapped.length ? "我是有底线的~~~" : "暂无部门数据"
                });
            },
            fail: () => {
                dd.hideLoading();
                this.setData({ footerContent: "加载失败" });
            }
        });
    },

    onDeptSwitchTap(e) {
        const rawId = e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.id : null;
        if (rawId == null || rawId === "") {
            dd.showToast({ content: "部门信息有误（未拿到部门 id）" });
            return;
        }
        const targetIndex = this.data.deptList.findIndex(item => String(item.id) === String(rawId));
        const dept = targetIndex >= 0 ? this.data.deptList[targetIndex] : null;
        if (!dept) {
            dd.showToast({ content: "部门信息有误" });
            return;
        }
        const nextValue = !dept.attendanceEnabled;
        const nextList = this.data.deptList.slice();
        nextList[targetIndex] = { ...nextList[targetIndex], attendanceEnabled: nextValue };
        this.setData({ deptList: nextList });
        this.updateDepartmentStatus(dept.id, nextValue, dept.attendanceEnabled);
    },

    updateDepartmentStatus(deptId, nextValue, previous) {
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/admin/departments/" + deptId + "/status",
            method: "POST",
            dataType: "json",
            data: JSON.stringify({ status: nextValue ? 1 : 0 }),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (this.data.app.authToken || "")
            },
            success: res => {
                const body = res && res.data;
                if (body && body.code != null && body.code !== 0) {
                    this.rollbackSwitch(deptId, previous);
                    dd.showToast({ content: body.message || "更新失败" });
                    return;
                }
                // 使用后端最新数据回填页面与全局筛选缓存
                this.fetchDepartments();
                dd.showToast({ content: nextValue ? "已开启考勤显示" : "已关闭考勤显示" });
            },
            fail: err => {
                this.rollbackSwitch(deptId, previous);
                dd.showToast({ content: (err && err.errorMessage) ? err.errorMessage : "更新失败" });
            }
        });
    },

    rollbackSwitch(deptId, previous) {
        const targetIndex = this.data.deptList.findIndex(item => String(item.id) === String(deptId));
        if (targetIndex >= 0) {
            const nextList = this.data.deptList.slice();
            nextList[targetIndex] = {
                ...nextList[targetIndex],
                attendanceEnabled: previous
            };
            this.setData({ deptList: nextList });
        }
    }
});
