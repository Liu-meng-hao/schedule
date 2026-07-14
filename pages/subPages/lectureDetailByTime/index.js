Page({
    data: {
        app: getApp(),
        // 第几周
        weeks:1,
        // 周几
        week: 4,
        // 开始节
        startLecture: 3,
        // 结束节
        endLecture:5,
        // whichWeek: 1
        // 底部消息
        bottomTip:"",
        noBottomTip:"",
        haveBottomTip:"",
        leaveBottomTip:"",
        lec:["1","2","3","4","5"],
        week_str: ["一", "二", "三", "四", "五", "六", "日"],
        weeks_str: ["一", "二", "三", "四", "五", "六", "七","八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十"],
        whichWeek:8,
        haveClassUserList: [
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
        ],
        noneClassUserList: [
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
        ],
        leaveUserList: [
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
            // {
            //     userid: "15422455524581135",
            //     name: "测试",
            //     location: "0#505",
            //     dept: "部门",
            //     info: "男 "
            // },
        ],
        topValues: [0, 0, 0],
        digitalIndex: -1,
        isLoading: false,
        havaClassHasMore: true,
        noneClassHasMore: true,
        leaveClassHasMore: true,
        haveClassCurrentPage: 0,
        noneClassCurrentPage: 0,
        leaveClassCurrentPage: 0,
        pageSize:20
    },

    onLoad(query) {
        const defaultTab = parseInt(query.defaultTab, 10);
        const digitalIndex = (defaultTab === 0 || defaultTab === 1 || defaultTab === 2) ? defaultTab : 0;
        this.setData({
            week: query.week,
            weeks: query.weeks,
            startLecture: query.startLecture,
            endLecture: query.endLecture,
            whichWeek: parseInt(query.weeks, 10) + 1,
            haveClassUserList: [],
            noneClassUserList: [],
            leaveUserList: [],
            topValues: [0, 0, 0],
            isLoading: false,
            havaClassHasMore: true,
            noneClassHasMore: true,
            leaveClassHasMore: true,
            digitalIndex: digitalIndex,
            haveClassCurrentPage: 0,
            noneClassCurrentPage: 0,
            leaveClassCurrentPage: 0,
        });

        this.topCountValueDoRequest();
        this.doRequest();
        // this.leaveClassDoRequest();
    },
    onShow() { },

    //点击列表用户事件
    getUserId(user) {
        dd.showActionSheet({
            title: '选择操作',
            items: ['查看详细信息', '拨打电话'],
            cancelButtonText: '取消好了',
            success: (res) => {
                if (res.index === 0) {
                    //页面跳转
                    dd.navigateTo({
                        url: "/pages/subPages/userDetail/index?userid=" +
                            user.userid +
                            "&week=" +
                            this.data.whichWeek
                    });
                } else if (res.index === 1) {
                    dd.callUsers({
                        users: [user.userid], //用户列表，工号
                        success: function (res) { },
                        fail: function (err) { }
                    })
                }
            },
        });
    },

    onPanelClickedEvent(index) {
        console.log("点击数字index：" + index);
        this.setData({
            digitalIndex: index
        });
        this.doRequest();
    },

    // loadMore() {
    //     this.doRequest();
    // },
    lower() {
      this.doRequest();
    },


    doRequest() {
        if (this.data.digitalIndex === 0) {
             this.setData({
                bottomTip:this.data.noBottomTip
              })
            if (this.data.noneClassHasMore) {
                this.noneClassDoRequest();
            }
        } else if (this.data.digitalIndex === 1) {
            this.setData({
              bottomTip:this.data.haveBottomTip
              })
            if (this.data.havaClassHasMore) {
                this.havaClassDoRequest();
            }
        } else if (this.data.digitalIndex === 2) {
              this.setData({
                 bottomTip:"我也是有底线的~~~"
              })
            if (this.data.leaveClassHasMore) {
                this.leaveClassDoRequest();
            }
        }
    },

    havaClassDoRequest() {
        if (this.data.havaClassHasMore) {
            let outerThis = this;
            this.setData({
                isLoading: true
            });
            dd.httpRequest({
                url: outerThis.data.app.BASE_URL + "/course/findUserByClassInPeriod",
                method: "GET",
                dataType: "json",
                data: {
                    startLesson: parseInt(outerThis.data. startLecture)+1,
                    endLesson:parseInt(outerThis.data.endLecture)+1,
                    week: parseInt(outerThis.data.week)+1,
                    startWeek:parseInt(outerThis.data.weeks)+1,
                    useridList: outerThis.data.app.temporary.LessonUserList,
                    page: outerThis.data.haveClassCurrentPage,
                    userType: 0,
                    pageSize:outerThis.data.pageSize
                },
                success: res => {
                    console.log("查询有课人员列表：", res.data.data);
                    let newHaveClassUserList = outerThis.data.haveClassUserList;
                    //.slice(0, 5) + '...'
                    // console.log("课详细信息页 ： ", res.data.data);
                    if (res.data.data) {
                        res.data.data.byClass.forEach(item => {
                            newHaveClassUserList.push({
                                userid: item.userid,
                                name: item.u_name,
                                location: item.u_location,
                                dept: item.group,
                                info: item.u_class  
                            });
                        })
                        outerThis.setData({
                            haveClassUserList: newHaveClassUserList,
                            isLoading: false,
                            havaClassHasMore: res.data.data.byClass.length >= outerThis.data.pageSize,
                            haveClassCurrentPage: outerThis.data.haveClassCurrentPage + 1,
                        });
                        if(outerThis.data.havaClassHasMore){
                              outerThis.setData({
                               haveBottomTip:"加载中···"
                              })
                            }else{
                              outerThis.setData({
                                haveBottomTip:"我也是有底线的~ ~ ~"
                              })
                            }
                        outerThis.setData({
                          bottomTip:outerThis.data.haveBottomTip
                        })
                        console.log("更新data信息===>", {
                            haveClassUserList: newHaveClassUserList,
                            isLoading: false,
                            havaClassHasMore: res.data.data.byClass.length >= outerThis.data.pageSize,
                            haveClassCurrentPage: outerThis.data.haveClassCurrentPage + 1,
                        });
                        dd.hideLoading();
                    } else {
                        outerThis.setData({
                            isLoading: false
                        });
                        dd.hideLoading();
                        dd.showToast({ content: "请重新尝试~" });
                    }
                },
                fail: err => {
                    dd.hideLoading();
                    outerThis.setData({
                        isLoading: false
                    });
                    console.log("lectureDetail  详细信息 请求失败！！！");
                }
            });
        }
    },

    noneClassDoRequest() {
        if (this.data.noneClassHasMore) {
            let outerThis = this;
            dd.httpRequest({
                url: outerThis.data.app.BASE_URL + "/course/findUserByClassInPeriod",
                method: "GET",
                dataType: "json",
                data: {
                    startLesson: parseInt(outerThis.data. startLecture)+1,
                    endLesson:parseInt(outerThis.data.endLecture)+1,
                    week: parseInt(outerThis.data.week)+1,
                    startWeek:parseInt(outerThis.data.weeks)+1,
                    useridList: outerThis.data.app.temporary.LessonUserList,
                    page: outerThis.data.noneClassCurrentPage,
                    userType: 1,
                    pageSize:20
                },
                success: res => {
                    // console.log("查询无课人员列表：", res.data.data);
                    let newNoneClassUserList = outerThis.data.noneClassUserList;
                    // console.log("课详细信息页 ： ", res.data.data);
                    if (res.data.data) {
                        res.data.data.notByClass.forEach(item => {
                            newNoneClassUserList.push({
                                userid: item.userid,
                                name: item.u_name,
                                location: item.u_location,
                                dept: item.group,
                                info: item.u_class,
                                pageSize:outerThis.data.pageSize
                            });
                        })
                        outerThis.setData({
                            noneClassUserList: newNoneClassUserList,
                            isLoading: false,
                            noneClassHasMore: res.data.data.notByClass.length >= outerThis.data.pageSize,
                            noneClassCurrentPage: outerThis.data.noneClassCurrentPage + 1,
                        });
                          if(outerThis.data.noneClassHasMore){
                              outerThis.setData({
                                noBottomTip:"加载中···"
                              })
                            }else{
                              outerThis.setData({
                                noBottomTip:"我也是有底线的~~~"
                              })
                            }
                            outerThis.setData({
                              bottomTip:outerThis.data.noBottomTip
                            })
                        // console.log("更新data信息===>", {
                        //     noneClassUserList: newNoneClassUserList,
                        //     isLoading: false,
                        //     noneClassHasMore: res.data.data.notByClass.length >= outerThis.data.pageSize,
                        //     noneClassCurrentPage: outerThis.data.noneClassCurrentPage + 1,
                        // });
                        dd.hideLoading();
                    } else {
                        outerThis.setData({
                            isLoading: false
                        });
                        dd.hideLoading();
                        dd.showToast({ content: "请重新尝试~" });
                    }
                },
                fail: err => {
                    dd.hideLoading();
                    outerThis.setData({
                        isLoading: false
                    });
                    console.log("lectureDetail  详细信息 请求失败！！！");
                }
            });
        }

    },

    leaveClassDoRequest() {
        if (this.data.leaveClassHasMore) {
            let outerThis = this;
            dd.httpRequest({
                url: outerThis.data.app.BASE_URL + "/course/findUserByClassInPeriod",
                method: "GET",
                dataType: "json",
                data: {
                    startLesson: parseInt(outerThis.data. startLecture)+1,
                    endLesson:parseInt(outerThis.data.endLecture)+1,
                    week: parseInt(outerThis.data.week)+1,
                    startWeek:parseInt(outerThis.data.weeks)+1,
                    useridList: outerThis.data.app.temporary.LessonUserList,
                    page: outerThis.data.leaveClassCurrentPage,
                    userType: 2,
                    pageSize:20
                },
                success: res => {
                    console.log("查询请假课人员列表：", res.data.data);
                    let newLeaveUserList = [];
                    //.slice(0, 5) + '...'
                    // console.log("课详细信息页 ： ", res.data.data);
                    if (res.data.data) {
                        res.data.data.userByLeave.forEach(item => {
                            newLeaveUserList.push({
                                userid: item.userid,
                                name: item.u_name,
                                location: item.u_location,
                                dept: item.group,
                                info: item.u_class,
                                pageSize:outerThis.data.pageSize
                            });
                        })
                       
                        outerThis.setData({
                            leaveUserList: newLeaveUserList,
                            isLoading: false,
                            leaveClassHasMore: res.data.data.userByLeave.length >= outerThis.data.pageSize,
                            leaveClassCurrentPage: outerThis.data.leaveClassCurrentPage + 1,
                        });

                        console.log("更新data信息===>", {
                            leaveUserList: newLeaveUserList,
                            isLoading: false,
                            leaveClassHasMore: res.data.data.userByLeave.length >= outerThis.data.pageSize,
                            leaveClassCurrentPage: outerThis.data.leaveClassCurrentPage + 1,
                        });
                    } else {
                        outerThis.setData({
                            isLoading: false
                        });
                        dd.showToast({ content: "请重新尝试~" });
                    }
                },
                fail: err => {
                    outerThis.setData({
                        isLoading: false
                    });
                    console.log("lectureDetail  详细信息 请求失败！！！");
                }
            });
        }
    },


    // 缺少一个获取三项任人数的接口
    // 无课、有课、请假人数请求
    topCountValueDoRequest() {
        let outerThis = this;
        dd.showLoading({ content: "加载中···" });
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/course/selectUserCountInPeriod",
            method: "GET",
            dataType: "json",
            data: {
                startLesson: parseInt(outerThis.data.startLecture)+1,
                endLesson:parseInt(outerThis.data.endLecture)+1,
                week: parseInt(outerThis.data.week)+1,
                startWeek:parseInt(outerThis.data.weeks)+1,
                useridList: outerThis.data.app.temporary.LessonUserList,
            },
            success: res => {
                if (res.data.data !== null) {
                    outerThis.setData({
                        topValues: [res.data.data.notHaveClass, res.data.data.haveClass, res.data.data.isLeave]
                    });
                } else {
                    outerThis.setData({
                        topValues: [0, 0, 0]
                    });
                }
                dd.hideLoading();
            },
            fail: err => {
                dd.hideLoading();
            }
        });
    },



    
});