Page({
    data: {
        app: getApp(),
        deptList: [],
        footerContent: "加载中..."
    },

    onLoad() {
        this.fetchDepartments();
    },

    fetchDepartments() {
        dd.showLoading({ content: "加载中..." });
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/admin/departments",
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
                    name: item.name || item.dept_name || item.d_name || "未命名部门"
                }));
                this.setData({
                    deptList: mapped,
                    footerContent: mapped.length ? "点击「删除」后将在弹窗中确认" : "暂无部门数据"
                });
            },
            fail: () => {
                dd.hideLoading();
                this.setData({ footerContent: "加载失败" });
            }
        });
    },

    onDeleteTap(e) {
        const id = e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.id : null;
        const name = (e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.name : null) || "该部门";
        if (id == null) {
            dd.showToast({ content: "部门信息有误" });
            return;
        }
        const outerThis = this;
        dd.confirm({
            title: "删除部门",
            content: "确定删除「" + name + "」吗？删除后不可恢复。",
            confirmButtonText: "删除",
            cancelButtonText: "取消",
            success(result) {
                if (!result.confirm) return;
                dd.showLoading({ content: "删除中..." });
                dd.httpRequest({
                    url: outerThis.data.app.BASE_URL + "/api/admin/departments/" + id,
                    method: "DELETE",
                    dataType: "json",
                    headers: {
                        Authorization: "Bearer " + (outerThis.data.app.authToken || "")
                    },
                    success: res => {
                        dd.hideLoading();
                        const payload = res && res.data;
                        if (payload && payload.code !== 0) {
                            dd.showToast({ content: (payload && payload.message) || "删除失败" });
                            return;
                        }
                        dd.showToast({ content: "删除成功", type: "success" });
                        outerThis.fetchDepartments();
                        // 同步更新全局部门列表（筛选页等使用）
                        const app = getApp();
                        if (app && typeof app.fetchDepartments === "function") {
                            app.fetchDepartments();
                        }
                    },
                    fail: () => {
                        dd.hideLoading();
                        dd.showToast({ content: "删除失败，请重试" });
                    }
                });
            }
        });
    }
});
