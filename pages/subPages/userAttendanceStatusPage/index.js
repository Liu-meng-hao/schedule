Page({
    data: {
        app: getApp(),
        userList: [],
        footerContent: "请输入关键词搜索用户"
    },

    normalizeUserKey(rawUserId) {
        if (rawUserId == null || rawUserId === "") return "";
        const n = parseInt(rawUserId, 10);
        return Number.isFinite(n) ? String(n) : String(rawUserId).trim();
    },

    onShow() {
        this.setData({
            userList: [],
            footerContent: "请输入关键词搜索用户"
        });
    },

    normalizeAttendanceEnabled(item) {
        if (item.attendanceEnabled != null) {
            return !!item.attendanceEnabled;
        }
        const statusValue = item.status != null
            ? item.status
            : (item.attendance_status != null
                ? item.attendance_status
                : (item.attendance_enabled != null
                    ? item.attendance_enabled
                    : item.enable_attendance));
        if (statusValue == null) {
            return true;
        }
        const statusStr = String(statusValue).toLowerCase();
        return statusValue === 1 || statusValue === true || statusStr === "1" || statusStr === "true";
    },

    mapUserItem(item) {
        const resolvedId = item.id != null
            ? item.id
            : (item.userid != null ? item.userid : item.user_id);
        return {
            id: resolvedId,
            userid: resolvedId,
            u_name: item.name || item.u_name || "",
            u_institute: item.u_institute || item.institute || "",
            u_class: item.u_class || item.class_name || "",
            u_location: item.u_location || item.location || "",
            u_phone: item.phone || item.u_phone || "",
            u_avatar: item.avatar || item.u_avatar || "",
            attendanceEnabled: this.normalizeAttendanceEnabled(item),
            attendanceStatusProvided: !!item.attendanceStatusProvided
        };
    },

    onGetSearchValueEvent(userList) {
        const mapped = (userList || []).map(item => this.mapUserItem(item));
        this.setData({
            userList: mapped,
            footerContent: mapped.length ? "以上为搜索内容" : "暂无搜索结果"
        });
        this.refreshUserStatusFromApi(mapped);
    },

    extractStatusFromPayload(payload) {
        const target = payload && payload.user ? payload.user : payload;
        const statusValue = target && target.status != null
            ? target.status
            : (target && target.attendance_status != null
                ? target.attendance_status
                : (target && target.attendance_enabled != null
                    ? target.attendance_enabled
                    : (target ? target.enable_attendance : null)));
        if (statusValue == null) return null;
        const statusStr = String(statusValue).toLowerCase();
        return (statusValue === 1 || statusValue === true || statusStr === "1" || statusStr === "true");
    },

    refreshUserStatusFromApi(list) {
        if (!Array.isArray(list) || !list.length) return;
        const app = this.data.app;
        const ids = Array.from(new Set(list
            .filter(item => {
                const key = this.normalizeUserKey(item.id || item.userid || item.user_id);
                if (!key) return false;
                // 搜索结果已带 status 时不额外请求用户详情，避免并发请求过多
                return !item.attendanceStatusProvided;
            })
            .map(item => this.normalizeUserKey(item.id || item.userid || item.user_id))
            .filter(Boolean)));
        if (!ids.length) return;
        ids.forEach(id => {
            dd.httpRequest({
                url: app.BASE_URL + "/api/users/" + id,
                method: "GET",
                dataType: "json",
                headers: {
                    Authorization: "Bearer " + (app.authToken || "")
                },
                success: res => {
                    const body = res && res.data;
                    const payload = (body && body.data) || body;
                    const enabled = this.extractStatusFromPayload(payload);
                    if (enabled == null) return;
                    const nextList = this.data.userList.slice();
                    const idx = nextList.findIndex(item => this.normalizeUserKey(item.id || item.userid || item.user_id) === String(id));
                    if (idx >= 0) {
                        nextList[idx] = { ...nextList[idx], attendanceEnabled: !!enabled, attendanceStatusProvided: true };
                        this.setData({ userList: nextList });
                    }
                }
            });
        });
    },

    onClearSearchBoxEvent() {
        this.setData({
            userList: [],
            footerContent: "请输入关键词搜索用户"
        });
    },

    onUserAttendanceSwitchTap(e) {
        const rawUserId = e.currentTarget && e.currentTarget.dataset
            ? (e.currentTarget.dataset.id || e.currentTarget.dataset.userId || e.currentTarget.dataset.userid)
            : null;
        if (rawUserId == null || rawUserId === "") {
            dd.showToast({ content: "用户信息有误（未拿到用户ID）" });
            return;
        }
        const key = this.normalizeUserKey(rawUserId);
        const userId = key ? parseInt(key, 10) : NaN;
        if (!key || !Number.isFinite(userId)) {
            dd.showToast({ content: "缺少用户ID，无法更新" });
            return;
        }
        const targetIndex = this.data.userList.findIndex(item => this.normalizeUserKey(item.id || item.userid || item.user_id) === key);
        const previous = targetIndex >= 0 ? this.data.userList[targetIndex].attendanceEnabled : true;
        const nextValue = !previous;
        if (targetIndex >= 0) {
            const nextList = this.data.userList.slice();
            nextList[targetIndex] = {
                ...nextList[targetIndex],
                attendanceEnabled: nextValue
            };
            this.setData({
                userList: nextList
            });
        }
        this.updateUserAttendanceStatus(userId, nextValue, previous);
    },

    updateUserAttendanceStatus(userId, nextValue, previous) {
        const statusValue = nextValue ? 1 : 0;
        const requestBody = { status: statusValue };
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/admin/users/" + userId + "/status",
            method: "POST",
            dataType: "json",
            data: JSON.stringify(requestBody),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (this.data.app.authToken || "")
            },
            success: res => {
                const body = res && res.data;
                if (body && body.code != null && body.code !== 0) {
                    this.rollbackUserAttendanceSwitch(userId, previous);
                    dd.showToast({ content: body.message || "更新失败" });
                    return;
                }
                // 立即按用户详情接口回填，确保展示以后端最终状态为准
                this.refreshUserStatusFromApi([{ id: userId }]);
                dd.showToast({ content: nextValue ? "已设为参与考勤" : "已设为不参与考勤" });
            },
            fail: err => {
                this.rollbackUserAttendanceSwitch(userId, previous);
                dd.showToast({ content: (err && err.errorMessage) ? err.errorMessage : "更新失败" });
            }
        });
    },

    rollbackUserAttendanceSwitch(userId, previous) {
        const key = this.normalizeUserKey(userId);
        const targetIndex = this.data.userList.findIndex(item => this.normalizeUserKey(item.id || item.userid || item.user_id) === key);
        if (targetIndex >= 0) {
            const nextList = this.data.userList.slice();
            nextList[targetIndex] = {
                ...nextList[targetIndex],
                attendanceEnabled: previous
            };
            this.setData({ userList: nextList });
        }
    }
});
