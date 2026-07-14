Page({
    data: {
        app: getApp(),
        footerContent: "",
        userList: [
            // {
            //     "id": 17,
            //     "userid": "15422455524581135",
            //     "u_name": "刘启春",
            //     "ut_type": 2,
            //     "u_location": "校外基地",
            //     "u_group": 1,
            //     "u_sit": 1,
            //     "u_institute": "信息工程学院",
            //     "u_major": "计算机科学与技术",
            //     "u_class": "计科185",
            //     "u_stuid": "20181515114",
            //     "u_sex": 0,
            //     "u_phone": "15136406316",
            //     "u_avatar": "https://static-legacy.dingtalk.com/media/lADPDgQ9rG0g3m7NAz7NAv8_767_830.jpg",
            //     "u_update": 1597136373629
            // },
        ],
        userListBackup: [],// 列表用户备份
        haveUserMore:true,
        page: 1,
        page_size: 15,
        hasInitialized: false,
    },

    onLoad() {
        this.setData({ hasInitialized: true });
    },

    onShow() {
        if (!this.data.hasInitialized) {
            this.setData({ hasInitialized: true });
        }
        this.resetListAndLoad();
    },

    resetListAndLoad() {
        this.setData({
            userList: [],
            userListBackup: [],
            footerContent: "",
            page: 1
        });
        dd.showLoading({ content: "加载中..." });
        this.doRequest();
    },
    // 滚动到底调用的方法
    lower(){
        this.doRequest();
    },
    // 请求方法
    doRequest(){
        let outerThis = this;
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/search",
            method: "GET",
            dataType: "json",
            data: { 
                keyword: "",
                page: outerThis.data.page,
                page_size: outerThis.data.page_size
            },
            headers: {
                Authorization: "Bearer " + (outerThis.data.app.authToken || "")
            },
            success: res => {
                const payload = res && res.data;
                if (!payload || (payload.code != null && payload.code !== 0)) {
                    dd.hideLoading();
                    dd.showToast({ content: (payload && payload.message) || "出现异常~" });
                    return;
                }
                const data = payload.data != null ? payload.data : payload;
                const list = Array.isArray(data)
                    ? data
                    : (data && (data.items || []));
                let newUserList = outerThis.data.userList;
                if (list && list.length) {
                    if (list.length === outerThis.data.page_size) {
                        outerThis.setData({
                            footerContent: "加载中...",
                        });
                    } else {
                        outerThis.setData({
                            footerContent: "我是有底线的~~~",
                        });
                    }
                    list.forEach(item => {
                        const userId = item.userid != null ? item.userid : item.id;
                        const mapped = {
                            "id": item.id,
                            "userid": userId,
                            "u_name": item.name || item.u_name || "",
                            "ut_type": item.ut_type != null ? item.ut_type : item.role,
                            "u_location": item.u_location || item.location || "",
                            "u_group": item.u_group || item.group || "",
                            "u_sit": item.u_sit || item.sit || "",
                            "u_institute": item.u_institute || item.institute || "",
                            "u_major": item.u_major || item.major || "",
                            "u_class": item.u_class || item.class_name || "",
                            "u_stuid": item.u_stuid || item.student_id || "",
                            "u_sex": item.u_sex != null ? item.u_sex : item.sex,
                            "u_phone": item.phone || item.u_phone || "",
                            "u_avatar": item.avatar || item.u_avatar || "",
                            "u_update": item.u_update || item.updated_at
                        };
                        newUserList.push(mapped);
                    });
                } else {
                    outerThis.setData({ footerContent: "我是有底线的~~~" });
                }
                outerThis.setData({
                    userList: newUserList,
                    userListBackup: newUserList,
                    page: outerThis.data.page + 1,
                });
                dd.hideLoading();
            },
            fail: err => {
                dd.hideLoading();
                dd.showToast({ content: "出现异常~" });
            }
        });
    },
    // 点击搜索列表用户事件
    onGetSearchValueEvent(userList) {
        this.setData({
            "userList": userList,
            footerContent: "以上为搜索内容"
        });
    },

    // 点击SearchBox清除
    onClearSearchBoxEvent(e) {
        this.setData({
            userList: this.data.userListBackup,
            footerContent: "我是有底线的~"
        });
    },

    onUserItemTap() {
        // 用户管理页仅用于删除用户/课程，点击不做跳转
    },


    onRightItemClickEvent(e) {
        //console.log("userManager onRightItemClickEvent: execute!", e);
        let outerThis = this;
        const type = e.detail.type;// delete:删除  other：删除课表
        let tip='';
        if (type === 'delete') {
            tip = "你确定删除该用户吗?"
        } else if (type === 'other') {
            tip = "你确定删除该用户的课表吗?"
        }

        dd.confirm({
            title: '温馨提示',
            content: tip,
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            success: (result) => {
                // console.log("userManager RightEvent confirm 执行");
                if (result.confirm) {
                    if (type === 'delete') {
                        //console.log("userManager onRightItemClickEvent:","点击删除用户");
                        //【删除用户】请求
                        const rawUserId = e && e.extra && e.extra.userInfo ? e.extra.userInfo.id : null;
                        const deleteUserId = rawUserId != null ? parseInt(rawUserId, 10) : NaN;
                        if (!Number.isFinite(deleteUserId)) {
                            dd.showToast({ content: "缺少用户ID，无法删除" });
                            e.done();
                            return;
                        }
                        dd.httpRequest({
                            url: outerThis.data.app.BASE_URL + "/api/admin/users/" + deleteUserId,
                            method: "DELETE",
                            dataType: "json",
                            headers: {
                                Authorization: "Bearer " + (outerThis.data.app.authToken || "")
                            },
                            success: res => {
                                const payload = res && res.data;
                                if (payload && payload.code != null && payload.code !== 0) {
                                    dd.showToast({ content: payload.message || "删除失败" });
                                    return;
                                }
                                var newUserList =[];
                                outerThis.data.userList.forEach(itm => {
                                    const matchId = (itm.id != null && String(itm.id) === String(deleteUserId));
                                    const matchUserId = (itm.userid != null && String(itm.userid) === String(deleteUserId));
                                    if (!matchId && !matchUserId) {
                                        newUserList.push(itm);
                                    }
                                });
                                //console.log("newUserList:", newUserList)
                                outerThis.setData({
                                    userList: newUserList,
                                    userListBackup: newUserList
                                });
                                dd.showToast({
                                    content: "删除用户成功",
                                    type: "success"
                                });
                            },
                            fail: err => {
                                // console.log("删除【用户】失败");
                                dd.showToast({content:"出现异常"});
                            }
                        });
                    } else if (type === 'other') {
                        // 删除用户全部课程：DELETE /api/admin/users/{id}/courses
                        const rawUserId = e && e.extra && e.extra.userInfo ? (e.extra.userInfo.id != null ? e.extra.userInfo.id : e.extra.userInfo.userid) : null;
                        const deleteCoursesUserId = rawUserId != null ? parseInt(rawUserId, 10) : NaN;
                        if (!Number.isFinite(deleteCoursesUserId)) {
                            dd.showToast({ content: "缺少用户ID，无法删除课表" });
                            e.done();
                            return;
                        }
                        dd.httpRequest({
                            url: outerThis.data.app.BASE_URL + "/api/admin/users/" + deleteCoursesUserId + "/courses",
                            method: "DELETE",
                            dataType: "json",
                            headers: {
                                Authorization: "Bearer " + (outerThis.data.app.authToken || "")
                            },
                            success: res => {
                                const payload = res && res.data;
                                if (payload && payload.code != null && payload.code !== 0) {
                                    dd.showToast({ content: payload.message || "删除课表失败" });
                                    return;
                                }
                                dd.showToast({
                                    content: payload && payload.message ? payload.message : "已删除用户所有课程",
                                    type: "success"
                                });
                            },
                            fail: err => {
                                dd.showToast({ content: "出现异常" });
                            }
                        });
                    }
                    e.done();
                }
            },
        });
    }
});
