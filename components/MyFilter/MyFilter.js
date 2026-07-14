Component({
    mixins: [],
    data: {
        app:getApp(),
        checkedData: null,
        myFilterData: null,
        //时间检索第几周数组
        weeks: [
            "第1周",
            "第2周",
            "第3周",
            "第4周",
            "第5周",
            "第6周",
            "第7周",
            "第8周",
            "第9周",
            "第10周",
            "第11周",
            "第12周",
            "第13周",
            "第14周",
            "第15周",
            "第16周",
            "第17周",
            "第18周",
            "第19周",
            "第20周"
        ],
        // 时间检索周几组
        which_week: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
        // 时间检索节数组
        which_lec: ["第一大节", "第二大节", "第三大节", "第四大节", "第五大节"],
         // 时间筛选结果
        weekValues:[0],
      },
    props: {
        data: {
          
        },
        // filterData: null,

        onGetFilterData:function(data) {

        },

        isShowGroupEidit: false,
        isShowLocationEidit: false,
         // 时间段检索开关
        switch1: false,
        weeksIndex:0,
        lecValues:[3,0,0],
        onClickedGroupEidit: () => { },
        onClickedLocationEidit: () => { },
    },

    didMount() {
      // 设置默认第几周以及默认周几
       let outerThis = this;
       // 获取当前周
            // outerThis.setData({
            //     weeksIndex: weeksIndex
            // });
            // 获取当前星期几
            let w = new Date().getDay();
            let ws = [6,0,1,2,3,4,5]
            // console.log(w);
            outerThis.setData({
              lecValues:[ws[w],0,0]
            });
            
        

        this.getFilterDataStorage();
    },
    didUpdate() { },
    didUnmount() { },
    methods: {
        formSubmit: function (e) {
            // console.log("form发生了submit事件，携带数据为：", e.detail.value);
            this.props.onGetFilterData(e.detail.value);
        },
        formReset: function () {
            dd.showToast({ content: "重置了筛选" });
        },
        onClickedEiditEvent(e) {
            if (e.currentTarget.dataset.type === "group") {
                this.props.onClickedGroupEidit();
            } else if (e.currentTarget.dataset.type === "location") {
                this.props.onClickedLocationEidit();
            }
        },
        getFilterDataStorage() {
            let outerThis = this;
            dd.getStorage({
                key: "filterData",
                success: res => {
                    // console.log("【筛选组件】 读取缓存前 myFilterData:", outerThis.data.myFilterData);
                    outerThis.setData({
                        myFilterData: res.data
                    });
                    // console.log("【筛选页面】 读取缓存后 myFilterData <== ", outerThis.data.myFilterData);
                    this.chickFilterData();
                },
                fail: res => {
                    // console.log("【筛选页面】 读取缓存失败")
                }
            })
        },
        chickFilterData() {
            // console.log('run chickFilterData---------------------')
            if (this.data.myFilterData !== null || JSON.stringify(this.data.myFilterData) !== '{}') {
                // 部门判断是否已经选择
                let deptCheckedList = [];
                this.props.data.departmentList.forEach((item) => {
                    if (this.data.myFilterData.dept_checkbox) {
                        deptCheckedList.push(this.data.myFilterData.dept_checkbox.some(filterItem => {
                            return item.did === filterItem
                        }))
                    }
                })
                // 组判断是否已经选择
                let groupCheckedList = [];
                this.props.data.groupList.forEach((item) => {
                    if (this.data.myFilterData.group_checkbox) {
                        groupCheckedList.push(this.data.myFilterData.group_checkbox.some(filterItem => {
                            return item === filterItem
                        }))
                    }
                })

                // 性别判断是否已经选择
                let sexCheckedList = [];
                ['0', '1'].forEach(item => {
                    if (this.data.myFilterData.sex_checkbox) {
                        sexCheckedList.push(this.data.myFilterData.sex_checkbox.some(filterItem => {
                            return item === filterItem
                        }));
                    }
                })

                // 判断地点是否已经选择
                let locationCheckedList = [];
                this.props.data.locationList.forEach((item) => {
                    if (this.data.myFilterData.location_checkbox) {
                        locationCheckedList.push(this.data.myFilterData.location_checkbox.some(filterItem => {
                            return item === filterItem
                        }))
                    }
                })
                // console.log("filter组件内数据11111");
                var newCheckedData = {
                    deptCheckedList: deptCheckedList,
                    groupCheckedList: groupCheckedList,
                    sexCheckedList: sexCheckedList,
                    locationCheckedList: locationCheckedList,
                };

                this.setData({
                    checkedData: newCheckedData
                });

            } else {
                // 部门判断是否已经选择
                let deptCheckedList = [];
                this.props.data.departmentList.forEach((item) => {
                    deptCheckedList.push(true);
                })

                // 组判断是否已经选择
                let groupCheckedList = [];
                this.props.data.groupList.forEach((item) => {
                    groupCheckedList.push(true);
                })

                // 性别判断是否已经选择
                let sexCheckedList = [];
                [0, 1].forEach(item => {
                    sexCheckedList.push(true);
                })

                // 判断地点是否已经选择
                let locationCheckedList = [];
                this.props.data.locationList.forEach((item) => {
                    locationCheckedList.push(true);
                })
                var newCheckedData = {
                    deptCheckedList: deptCheckedList,
                    groupCheckedList: groupCheckedList,
                    sexCheckedList: sexCheckedList,
                    locationCheckedList: locationCheckedList,
                };
                // console.log("filter组件内数据2", newCheckedData);
                this.setData({
                    checkedData: newCheckedData
                });
            }
      
    },



     //------------------------ 时间段检索相关事件----------------------
        // 开关事件
        switchChange(e) {
          // e.stopPropagation();
          // console.log('switch1 发生 change 事件，携带值为', e.detail.value);
          this.setData({
          switch1: e.detail.value,
          });
      },

      // 时间滚轮滚动事件---选择周
          // picker 周发生变化事件
      onChange_lec(e) {
          // console.log(e.detail.value+"aaaaaaaaaaaaaaaaaaaaaaaaaa");
          var week = e.detail.value[0];
          var start = e.detail.value[1];
          var end = e.detail.value[2];
         if (start !== this.data.lecValues[1] && start > end) {
            end = start;
        }
        if (end !== this.data.lecValues[2] && end < start) {
            start = end;
        }
        this.setData({
            lecValues: [week,start, end]
        });
      },
      onChange_week(e) {
        console.log(e.detail.value);
        this.setData({
          weeksIndex: e.detail.value,
        });
      },
    }
});
