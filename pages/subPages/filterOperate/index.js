Page({
    data: {
        app: getApp(),
        filterShowData: {
            departmentList: [],
            groupList: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            locationList: []
        },
        isShowGroupEidit: false,
        isShowLocationEidit: false,

        weeks:0,
        week:0,
        startLec:0,
        endLec:0,
        weeksIndex:0,
    },

    onLoad(query) {
        // 筛选值对象
        // console.log("query:",query.week);
        this.setData({
          weeksIndex:query.week
        })
        let newData = {
            departmentList: [],
            groupList: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            locationList: []
        };
        // 从全局部门列表更新当前页筛选
        this.data.app.systemConfig.departmentList.forEach(item => {
            newData.departmentList.push(item);
        });
        // ...地点列表...
        this.data.app.systemConfig.locationList.forEach(item => {
            newData.locationList.push(item);
        });
        this.setData({
            filterShowData: newData
        });
    },
    onReady() { },
    onShow() {
        // 页面再次显示更新数据 ==> 显示/隐藏立即生效
        let newData = {
            departmentList: [],
            groupList: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            locationList: []
        };
        this.data.app.systemConfig.departmentList.forEach(item => {
            newData.departmentList.push(item);
        });
        this.data.app.systemConfig.locationList.forEach(item => {
            newData.locationList.push(item);
        });
        this.setData({
            filterShowData: newData,
            
        });
    },
    // 筛选组件返回筛选数据事件
    getFilterData(data) {
      // console.log("筛选出来的信息:",data);
      let outerThis = this;
      if(data.switch_checkbox){
        // 缓存
        dd.setStorage({
          key: "filterData",
          data: data,
        });
        // 调用接口，更新userList
        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/course/findUserClassList",
            method: "GET",
            dataType: "json",
            data: {
                deptList: data.dept_checkbox,
                groupList: data.group_checkbox,
                sexList: data.sex_checkbox,
                locationList: data.location_checkbox,
                startWeek: parseInt(data.week_checkbox) + 1
            },
            success: res => {
                if (res.data.data.userIdList) {
                    // 更新全局LessonUserList
                    outerThis.data.app.temporary.LessonUserList = res.data.data.userIdList,
                        // 跳转
                    dd.navigateTo({
                        url: "/pages/subPages/lectureDetailByTime/index?weeks="+
                          data.week_checkbox+
                          "&week="+data.lecs_checkbox[0]+
                          "&startLecture="+data.lecs_checkbox[1]+
                          "&endLecture="+data.lecs_checkbox[2]+
                          "&dapt="+data.dept_checkbox+
                          "&group="+data.group_checkbox+
                          "&sex="+data.sex_checkbox+
                          "&location="+data.location_checkbox
                    });
                }
              }
            })
    
        // 选择开启时间筛选
      }else{
        // 未开启时间筛选
        dd.setStorage({
            key: "filterData",
            data: data,
            success: function () {
                dd.switchTab({
                        url: "/pages/schedule/index?week="+data.week_checkbox
                    });
                // dd.navigateBack({
                //       delta: 2,
                // })
            }
        });
      }
     
    },

    // 地点显示管理已移除，保留空回调避免模板报错
    onClickedLocationEiditEvent() {},
});
