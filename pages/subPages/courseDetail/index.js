Page({
    data: {
        app: getApp(),
        courseId: null,
        course: {},
        week_str: ["", "一", "二", "三", "四", "五", "六", "日"]
    },
    onLoad(query) {
        if (query.id) {
            this.setData({ courseId: query.id });
            this.fetchCourseDetail(query.id);
        } else {
            dd.showToast({ content: "参数错误" });
            setTimeout(() => dd.navigateBack(), 1500);
        }
    },

    fetchCourseDetail(id) {
        let outerThis = this;
        dd.showLoading({ content: "查询中..." });
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/schedules/" + id,
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + outerThis.data.app.authToken
            },
            success: res => {
                if (res.data && res.data.code === 0 && res.data.data) {
                    outerThis.setData({
                        course: res.data.data
                    });
                } else {
                    dd.showToast({ content: (res.data && res.data.message) || "获取详情失败" });
                }
            },
            fail: err => {
                console.error("fetchCourseDetail fail", err);
                dd.showToast({ content: "网络请求失败" });
            },
            complete: () => {
                dd.hideLoading();
            }
        });
    }
});