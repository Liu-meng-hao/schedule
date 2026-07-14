Page({
    data: {
        app: getApp(),
        userList: [],
        searchKeyword: "",
        footerContent: "输入关键词搜索用户"
    },

    onLoad() {
        if (!this.isSuperAdmin()) {
            dd.showToast({ content: "仅超级管理员可操作" });
            setTimeout(() => dd.navigateBack(), 1500);
        }
    },

    /** 与个人中心一致：数字 2、字符串 "2"、或角色名含「超级」视为超级管理员 */
    isSuperAdmin() {
        const userInfo = this.data.app.userInfo || {};
        const role = userInfo.role != null ? userInfo.role : userInfo.ut_type;
        if (role == null) return false;
        if (typeof role === "string") return role === "2" || role.indexOf("超级") !== -1;
        return Number(role) === 2;
    },

    onSearchTap() {
        const keyword = (this.data.searchKeyword || "").trim();
        this.doSearch(keyword);
    },

    onSearchInput(e) {
        const value = (e && e.detail != null && e.detail.value != null)
            ? e.detail.value
            : (e && e.detail != null && typeof e.detail !== "object" ? e.detail : (e && e.value)) || "";
        this.setData({ searchKeyword: value });
        if (!String(value).trim()) {
            this.setData({ userList: [], footerContent: "输入关键词搜索用户" });
        }
    },

    doSearch(keyword) {
        if (!keyword) {
            this.setData({ userList: [], footerContent: "输入关键词搜索用户" });
            return;
        }
        const outerThis = this;
        dd.showLoading({ content: "搜索中..." });
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/search",
            method: "GET",
            dataType: "json",
            data: {
                keyword,
                page: 1,
                page_size: 20,
                // 超级管理员搜索时请求包含所有角色（含超级管理员），便于后端返回完整列表
                include_all_roles: 1
            },
            headers: {
                Authorization: "Bearer " + (this.data.app.authToken || "")
            },
            success(res) {
                dd.hideLoading();
                const payload = res && res.data;
                if (!payload || (payload.code != null && payload.code !== 0)) {
                    outerThis.setData({ userList: [], footerContent: (payload && payload.message) || "搜索异常" });
                    return;
                }
                const data = payload.data != null ? payload.data : payload;
                const raw = Array.isArray(data) ? data : (data && (data.items || data.list || [])) || [];
                const userList = raw.map(item => {
                    const roleVal = item.role != null ? item.role : item.ut_type;
                    const roleNum = typeof roleVal === "string" ? parseInt(roleVal, 10) : roleVal;
                    const isAdmin = roleNum === 1 || roleNum === 2;
                    return {
                        id: item.id != null ? item.id : item.userid,
                        name: item.name || item.u_name || "未命名",
                        avatar: item.avatar || item.u_avatar || "",
                        isAdmin
                    };
                });
                outerThis.setData({
                    userList,
                    footerContent: userList.length ? "非管理员可添加，管理员可解绑" : "没有找到相关用户"
                });
                if (userList.length === 0) {
                    dd.showToast({ content: "没有找到相关用户，换个关键词试试~" });
                }
            },
            fail() {
                dd.hideLoading();
                outerThis.setData({ userList: [], footerContent: "搜索失败" });
                dd.showToast({ content: "查询异常" });
            }
        });
    },

    getUserByIndex(index) {
        const list = this.data.userList || [];
        const i = parseInt(index, 10);
        return list[i];
    },

    onAddTap(e) {
        const index = e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.index : null;
        const user = index != null ? this.getUserByIndex(index) : null;
        if (!user || user.id == null) {
            dd.showToast({ content: "用户信息有误" });
            return;
        }
        const outerThis = this;
        dd.confirm({
            title: "添加管理员",
            content: "确定将「" + user.name + "」设为管理员吗？",
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            success(result) {
                if (!result.confirm) return;
                outerThis.setRole(user.id, 1, user.name, true);
            }
        });
    },

    onUnbindTap(e) {
        const index = e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.index : null;
        const user = index != null ? this.getUserByIndex(index) : null;
        if (!user || user.id == null) {
            dd.showToast({ content: "用户信息有误" });
            return;
        }
        const outerThis = this;
        dd.confirm({
            title: "解绑管理员",
            content: "确定解除「" + user.name + "」的管理员身份吗？",
            confirmButtonText: "解绑",
            cancelButtonText: "取消",
            success(result) {
                if (!result.confirm) return;
                outerThis.setRole(user.id, 0, user.name, false);
            }
        });
    },

    /**
     * 设置用户角色：POST + Body（钉钉端 GET 带 Body 会报错不发起请求，故用 POST）
     * 若后端仅支持 GET，可改为 GET 且 role 用 query：?role=1
     */
    setRole(userId, roleValue, userName, isAdd) {
        const outerThis = this;
        dd.showLoading({ content: isAdd ? "设置中..." : "解绑中..." });
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/super-admin/admins/" + userId + "/role",
            method: "POST",
            dataType: "json",
            data: JSON.stringify({ role: roleValue }),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (this.data.app.authToken || "")
            },
            success: res => {
                dd.hideLoading();
                const status = res && (res.status || res.statusCode);
                if (status === 404) {
                    dd.showToast({
                        content: "接口不存在(404)，请确认后端已实现 POST /api/super-admin/admins/{id}/role",
                        duration: 3000
                    });
                    return;
                }
                const payload = res && res.data;
                if (payload && payload.code !== 0) {
                    dd.showToast({ content: (payload.message) || (isAdd ? "设置失败" : "解绑失败") });
                    return;
                }
                dd.showToast({
                    content: (payload && payload.message) ? payload.message : (isAdd ? "添加成功" : "解绑成功"),
                    type: "success"
                });
                // 更新列表中该用户的 isAdmin 状态
                const list = (outerThis.data.userList || []).slice();
                const idx = list.findIndex(item => String(item.id) === String(userId));
                if (idx >= 0) {
                    list[idx] = { ...list[idx], isAdmin: isAdd };
                    outerThis.setData({ userList: list });
                }
            },
            fail: err => {
                dd.hideLoading();
                const status = err && (err.status || err.statusCode);
                if (status === 404) {
                    dd.showToast({
                        content: "接口不存在(404)，请确认后端已实现 POST /api/super-admin/admins/{id}/role",
                        duration: 3000
                    });
                } else {
                    dd.showToast({ content: isAdd ? "设置失败，请重试" : "解绑失败，请重试" });
                }
            }
        });
    }
});
