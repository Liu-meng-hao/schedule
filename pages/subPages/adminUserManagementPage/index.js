Page({
    data: {
        app: getApp(),
        adminList: [
            // {
            //     u_name: "刘启春",
            //     ut_title: "超级管理员",
            //     u_class: "计科185",
            //     u_location: "校外基地",
            //     u_major: "计算机科学与技术",
            //     userid: "15422455524581135",
            //     u_avatar: "http:///",
            //     u_institute: "信息工程学院",
            //     group: "三月家族第一期,利剑组"
            // },
        ],
        isShowSearchContentFooter: true,
    },

    onLoad() {
        let outerThis = this;
        dd.showLoading({ content: "加载中..." });
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/user/getUserList",
            method: "GET",
            dataType: "json",
            data: { userType: 1 },
            success: res => {
                if (res.data.data) {
                    let newAdminList = [];
                    res.data.data.userList.forEach(item => {
                        newAdminList.push(item);
                    });
                    this.setData({
                        adminList: newAdminList
                    });
                    dd.hideLoading();
                }
            },
            fail: err => {
                dd.hideLoading();
            }
        });
    },

    // 搜索列表item点击事件
    onClickedSearchUserEvent(user) {
        let outerThis = this;
        // console.log("管理员管理页面 点击搜索列表用户");

        //判断是否在下方管理员列表
        let isExist = this.data.adminList.some(item => {
            return item.userid === user.userid
        });

        if (isExist) {
            dd.showToast({ content: "用户已是管理员" });
        } else {
            dd.confirm({
                title: '温馨提示',
                content: '你确定设置' + user.u_name + '为管理员吗？',
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                success: (result) => {
                    if (result.confirm) {
                        //添加管理员 
                        dd.httpRequest({
                            url: outerThis.data.app.BASE_URL + "/user/setUserPost",
                            method: "POST",
                            dataType: "json",
                            data: {
                                userid: user.userid,
                                type: 1
                            },
                            success: res => {
                                dd.showToast({ content: "设置成功" });
                                let newAdminList = outerThis.data.adminList;
                                newAdminList.push(user);
                                outerThis.setData({
                                    adminList: newAdminList
                                });
                            },
                            fail: err => {
                                // console.log("adminManagementPage onClickedSearchUserEvent: 添加用户失败");
                                dd.showToast({ content: "设置失败" });
                            }
                        });
                    }
                },
            });
        }
    },

    // 清除搜索列表事件
    onClearSearchBoxEvent() {

    },

    // list-item 右滑操作
    onRightItemClickEvent(e) {
        let outerThis = this;
        // type值类型 delete:删除  other：删除课表
        const { type } = e.detail;
        dd.confirm({
            title: '温馨提示',
            content: "你确定删除该管理员吗?",
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            success: (result) => {
                // console.log("adminManagementPage RightEvent confirm 执行");
                if (result.confirm) {
                    if (type === 'delete') {
                        //console.log("adminManagementPage onRightItemClickEvent:","点击删除用户");
                        //移除用户管理员身份请求
                        dd.httpRequest({
                            url: outerThis.data.app.BASE_URL + '/user/setUserPost',
                            method: "POST",
                            dataType: "json",
                            data: {
                                userid: e.extra.userid,
                                type: 0
                            },
                            success: res => {
                                var newUserList = [];
                                outerThis.data.adminList.forEach(itm => {
                                    if (itm.userid !== e.extra.userid) {
                                        newUserList.push(itm);
                                    }
                                });
                                //console.log("newUserList:", newUserList)
                                outerThis.setData({
                                    adminList: newUserList,
                                });
                                dd.showToast({
                                    content: "删除成功",
                                });
                            },
                            fail: err => {
                                dd.showToast({
                                    content: "删除失败",
                                });
                                // console.log("删除【用户】失败");
                            }
                        });
                    }
                    e.done();
                }
            },
        });
    },

    // list-item右滑动事件
    onSwipeStartEvent() {

    }

});
