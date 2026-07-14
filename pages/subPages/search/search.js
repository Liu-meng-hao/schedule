Page({
    data: {
        app: getApp(),
        from: "",
        week: 1
    },

    onLoad(query) {
        if (query && query.from === "schedule" && query.week) {
            this.setData({
                from: "schedule",
                week: parseInt(query.week, 10) || 1
            });
        }
        if (query && query.from) {
            dd.setNavigationBar({ title: "搜索用户" });
        }
    },

    onSearchUserClick(user) {
        if (!user || (user.userid == null && user.id == null)) return;
        let userid = user.userid != null ? user.userid : user.id;
        let week = this.data.week || 1;
        if (this.data.from === "schedule") {
            dd.navigateTo({
                url: "/pages/subPages/userDetail/index?userid=" + encodeURIComponent(String(userid)) + "&week=" + week
            });
            return;
        }
        dd.navigateTo({
            url: "/pages/subPages/userDetail/index?userid=" + encodeURIComponent(String(userid)) + "&week=" + (this.data.app ? (this.data.app.systemConfig && this.data.app.systemConfig.nowWeek) || 1 : 1)
        });
    },

    onSearchLoadingFinished() {
        dd.hideLoading();
    }
});
