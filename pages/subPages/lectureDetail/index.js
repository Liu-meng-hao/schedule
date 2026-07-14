Page({
  data: {
    app: getApp(),
    lecture: 3,
    week: 4,
    whichWeek: 1,
    week_str: ["", "一", "二", "三", "四", "五", "六", "日"],
    absenceUserList: [
      //  {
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
      // }
    ],
    absenceDeleteDoRequest: [],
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
    topValues: [0, 0, 0, 0],
    digitalIndex: -1,
    isLoading: false,
    havaClassHasMore: true,
    noneClassHasMore: true,
    leaveClassHasMore: true,
    absenceHasMore: true,
    haveClassCurrentPage: 0,
    noneClassCurrentPage: 0,
    leaveClassCurrentPage: 0,
    absenceCurrentPage: 0,
    absenceFullList: [],
    pageSize: 20,
    noneBottomTip: "",
    haveBottomTip: "",
    leaveBottomTip: "",
    absenceBottomTip: "",
    creator: "",
    isAdminUser: false,
  },
  onLoad(query) {
    this.setData({
      week: parseInt(query.week),
      lecture: parseInt(query.lecture),
      whichWeek: parseInt(query.whichWeek),
      absenceUserList: [],
      absenceDeleteDoRequest: [],
      haveClassUserList: [],
      noneClassUserList: [],
      leaveClassUserList: [],
      topValues: [0, 0, 0, 0],
      isLoading: false,
      havaClassHasMore: true,
      noneClassHasMore: true,
      leaveClassHasMore: true,
      absenceHasMore: true,
      absenceFullList: [],
      absenceCurrentPage: 0,
      absenceBottomTip: "加载中···",
      digitalIndex: query.memberType - 1,
      haveClassCurrentPage: 0,
      noneClassCurrentPage: 0,
      leaveClassCurrentPage: 0,
      creator: this.data.app.userInfo.userid,
      isAdminUser: this.data.app.userInfo.ut_type > 0,
      noneBottomTip: "加载中···",
      haveBottomTip: "加载中···",
      leaveBottomTip: " ",

    });
    this.topCountValueDoRequest();
    this.doRequest();
  },
  onShow() { },


  //点击列表用户事件
  getUserId(user) {
    dd.showActionSheet({
      title: '选择对' + [' ( ' + user.name + ' ) '] + '的操作',
      items: ['查看详细信息', '拨打电话', '标记为迟到'],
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
          });
        } else if (res.index === 2) {
          if (this.data.isAdminUser === true) {
            this.absenceAddDoRequest(user);
          } else if (this.data.isAdminUser === false) {
            dd.alert({
              title: '管理员权限',
              content: '您无权标记',
              buttonText: '我知道了',
            });
          }
        }
      },
    });
  },

  getAbsenceUserId(user) {
    dd.showActionSheet({
      title: '选择对' + [' ( ' + user.name + ' ) '] + '操作',
      items: ['查看详细信息', '拨打电话', '取消标记'],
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
          });
        } else if (res.index === 2) {
          this.absenceDeleteDoRequest(user)
        }
      },
    });
  },

  onPanelClickedEvent(index) {
    this.setData({
      digitalIndex: index
    });
    if (index === 3 && this.data.absenceFullList.length === 0) {
      this.absenceDoRequest();
    } else {
      this.doRequest();
    }
  },

  lower() {
    this.doRequest();
  },

  doRequest() {
    if (this.data.digitalIndex === 0) {
      if (this.data.noneClassHasMore) {
        this.noneClassDoRequest();
      }
    } else if (this.data.digitalIndex === 1) {
      if (this.data.havaClassHasMore) {
        this.havaClassDoRequest();
      }
    } else if (this.data.digitalIndex === 2) {
      if (this.data.leaveClassHasMore) {
        this.leaveClassDoRequest();
      }
    } else if (this.data.digitalIndex === 3) {
      if (this.data.absenceFullList.length === 0) {
        this.absenceDoRequest();
      } else if (this.data.absenceHasMore) {
        this.absenceLoadMore();
      }
    }
  },
  //添加迟到或缺勤人员
  absenceAddDoRequest(user) {
    let outThis = this;
    dd.httpRequest({
      url: this.data.app.BASE_URL + "/latecomers/addLateUsers",
      method: "POST",
      dataType: "json",
      data: {
        userid: user.userid,
        lesson: outThis.data.lecture,
        week: outThis.data.week,
        serveral_week: outThis.data.whichWeek,
        creator: outThis.data.creator
      },
      success: res => {
        // console.log("添加迟到人员", res.data.data);

        if (res.data.code == 200) {
          // console.log("添加成功");
          let result = res.data.data;
          outThis.data.absenceUserList.push({
            userid: result.userid,
            name: result.u_name,
            location: result.u_location,
            dept: result.group,
            info: result.u_class

          })
          outThis.setData({
            absenceUserList: outThis.data.absenceUserList
          })


        } else {
          dd.hideLoading();
          dd.alert({
            title: '',
            content: '重复添加',
            buttonText: '我知道了',
          });
        }
      },
      fail: err => {
        dd.hideLoading();
        console.log("添加失败！！！");
      },
    });
  },
  // 查询迟到/缺勤人员（全量拉取，前端分页，模式与有课/无课一致）
  absenceDoRequest() {
    let outerThis = this;
    if (outerThis.data.absenceFullList.length > 0) {
      outerThis.absenceLoadMore();
      return;
    }
    outerThis.setData({ absenceBottomTip: "加载中···" });
    dd.httpRequest({
      url: outerThis.data.app.BASE_URL + "/latecomers/queryLatecommers",
      method: "GET",
      dataType: "json",
      data: {
        serveralWeek: outerThis.data.whichWeek,
        week: outerThis.data.week,
        lesson: outerThis.data.lecture,
        useridList: outerThis.data.app.temporary.LessonUserList,
      },
      success: res => {
        let fullList = [];
        if (res.data && res.data.data && res.data.data.latecomers) {
          res.data.data.latecomers.forEach(item => {
            fullList.push({
              userid: item.userid,
              name: item.u_name,
              location: item.u_location,
              dept: item.group,
              info: item.u_class
            });
          });
        }
        const pageSize = outerThis.data.pageSize;
        const firstPage = fullList.slice(0, pageSize);
        const hasMore = fullList.length > pageSize;
        const topValues = outerThis.data.topValues.slice();
        topValues[3] = fullList.length;
        outerThis.setData({
          absenceFullList: fullList,
          absenceUserList: firstPage,
          absenceCurrentPage: 1,
          absenceHasMore: hasMore,
          absenceBottomTip: hasMore ? "加载中···" : (fullList.length > 0 ? "共 " + fullList.length + " 人，已加载全部" : "我是有底线的~~~"),
          topValues: topValues,
          isLoading: false
        });
        dd.hideLoading();
      },
      fail: err => {
        dd.hideLoading();
        outerThis.setData({
          isLoading: false,
          absenceBottomTip: "加载失败，请重试"
        });
        dd.showToast({ content: "请重新尝试~" });
      },
    });
  },
  // 考勤分页：加载更多（从 absenceFullList 中取下一页）
  absenceLoadMore() {
    const outerThis = this;
    if (!outerThis.data.absenceHasMore) return;
    const fullList = outerThis.data.absenceFullList;
    const pageSize = outerThis.data.pageSize;
    const nextPage = outerThis.data.absenceCurrentPage + 1;
    const start = outerThis.data.absenceCurrentPage * pageSize;
    const end = nextPage * pageSize;
    const nextSlice = fullList.slice(start, end);
    const displayed = outerThis.data.absenceUserList.concat(nextSlice);
    const hasMore = fullList.length > displayed.length;
    outerThis.setData({
      absenceUserList: displayed,
      absenceCurrentPage: nextPage,
      absenceHasMore: hasMore,
      absenceBottomTip: hasMore ? "加载中···" : "共 " + fullList.length + " 人，已加载全部"
    });
  },
  // 取消标记迟到人员
  absenceDeleteDoRequest(user) {
    dd.httpRequest({
      url: this.data.app.BASE_URL + "/latecomers/logicalDeletion",
      method: "POST",
      dataType: "json",
      data: {
        userid: user.userid,
        lesson: this.data.lecture,
        week: this.data.week,
        serveral_week: this.data.whichWeek,
        creator: this.data.creator
      },
      success: res => {
        // console.log("取消标记成功");
        this.absenceDoRequest()
      },
      fail: err => {
        dd.hideLoading();
        console.log("取消标记失败！！！");
      },
    });
  },

  havaClassDoRequest() {
    if (this.data.havaClassHasMore == true) {
      let outerThis = this;
      dd.httpRequest({
        url: outerThis.data.app.BASE_URL + "/course/findUserByClass",
        method: "GET",
        dataType: "json",
        data: {
          lesson: outerThis.data.lecture,
          week: outerThis.data.week,
          startWeek: outerThis.data.whichWeek,
          useridList: outerThis.data.app.temporary.LessonUserList,
          page: outerThis.data.haveClassCurrentPage,
          userType: 0,
          pageSize: outerThis.data.pageSize
        },
        success: res => {
          // console.log("查询有课人员列表：", res.data.data);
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
            // console.log("更新data信息===>", {
            //   haveClassUserList: newHaveClassUserList,
            //   isLoading: false,
            //   havaClassHasMore: res.data.data.byClass.length >= outerThis.data.pageSize,
            //   haveClassCurrentPage: outerThis.data.haveClassCurrentPage + 1,
            // });
             // 判断加载更多为false时，更改footer提示
            if(outerThis.data.havaClassHasMore===false){
              outerThis.setData({
                haveBottomTip:"我是有底线的~~~"
              })
            }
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
        },
      });
    }
  },


  noneClassDoRequest() {
    // console.log(this.data.app.userInfo)
    if (this.data.noneClassHasMore == true) {
      let outerThis = this;
      dd.httpRequest({
        url: outerThis.data.app.BASE_URL + "/course/findUserByClass",
        method: "GET",
        dataType: "json",
        data: {
          lesson: outerThis.data.lecture,
          week: outerThis.data.week,
          startWeek: outerThis.data.whichWeek,
          useridList: outerThis.data.app.temporary.LessonUserList,
          page: outerThis.data.noneClassCurrentPage,
          userType: 1,
          pageSize: outerThis.data.pageSize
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
                info: item.u_class
              });
            })
            outerThis.setData({
              noneClassUserList: newNoneClassUserList,
              isLoading: false,
              noneClassHasMore: res.data.data.notByClass.length >= outerThis.data.pageSize,
              noneClassCurrentPage: outerThis.data.noneClassCurrentPage + 1,
            });
            // console.log("更新data信息===>", {
            //   noneClassUserList: newNoneClassUserList,
            //   isLoading: false,
            //   noneClassHasMore: res.data.data.notByClass.length >= outerThis.data.pageSize,
            //   noneClassCurrentPage: outerThis.data.noneClassCurrentPage + 1,
            // });
            // 判断加载更多为false时，更改footer提示
            if(outerThis.data.noneClassHasMore===false){
              outerThis.setData({
                noneBottomTip:"我是有底线的~~~"
              })
            }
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
      this.setData({
        leaveBottomTip: " "
      });
      dd.httpRequest({
        url: outerThis.data.app.BASE_URL + "/course/findUserByClass",
        method: "GET",
        dataType: "json",
        data: {
          lesson: outerThis.data.lecture,
          week: outerThis.data.week,
          startWeek: outerThis.data.whichWeek,
          useridList: outerThis.data.app.temporary.LessonUserList,
          // page: outerThis.data.leaveClassCurrentPage,
          userType: 2,
          // pageSize: outerThis.data.pageSize
        },
        success: res => {
          // console.log("查询请假课人员列表：", res.data.data);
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
                info: item.u_class
              });
            })
            outerThis.setData({
              leaveUserList: newLeaveUserList,
              isLoading: false,
              leaveClassHasMore: false,
              leaveBottomTip: "我是有底线的~~~"
            });
            // console.log("更新data信息===>", {
            //   leaveUserList: newLeaveUserList,
            //   isLoading: false,      
            // });
          } else {
            outerThis.setData({
              isLoading: false,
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

  // 无课、有课、请假人数请求
  topCountValueDoRequest() {
    let outerThis = this;
    dd.showLoading({ content: "加载中..." });
    dd.httpRequest({
      url: this.data.app.BASE_URL + "/course/selectUserCount",
      method: "GET",
      dataType: "json",
      data: {
        lesson: outerThis.data.lecture,
        week: outerThis.data.week,
        startWeek: outerThis.data.whichWeek,
        useridList: outerThis.data.app.temporary.LessonUserList,
      },
      success: res => {
        if (res.data.data !== null) {
          const topV = [res.data.data.userCountNotByClass, res.data.data.userCountByClass, res.data.data.userCoutByLeave];
          if (outerThis.data.isAdminUser) topV.push(outerThis.data.topValues[3] != null ? outerThis.data.topValues[3] : 0);
          outerThis.setData({ topValues: topV });
        } else {
          outerThis.setData({
            topValues: outerThis.data.isAdminUser ? [0, 0, 0, 0] : [0, 0, 0]
          });
        }
        dd.hideLoading();
      },
      fail: err => {
        dd.hideLoading();
      }
    });
  }
});