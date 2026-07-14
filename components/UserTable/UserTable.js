Component({
  mixins: [],
  data: {},
  props: {
    userLists: [
      //   {
      //     userid: "12313213",
      //     name: "刘启春",
      //     location: "0#505",
      //     dept: "三月家族",
      //     info: "利剑组负责人"
      //   },

      //   {
      //     userid: "12313213",
      //     name: "刘启春",
      //     location: "0#505",
      //     dept: "三月家族",
      //     info: "利剑组负责人"
      //   },
    ],
    onGetUserid: (user) => { },
    // onUpdate:() => { }
  },
  didMount() {
    // dd.httpRequest({
    //     url: this.data.app.BASE_URL + "/latecomers/queryLatecommers",
    //     method: "GET",
    //     dataType: "json",
    //     data: {
    //       serveralWeek: this.data.whichWeek,
    //       week: this.data.week,
    //       lesson: this.data.lecture,
    //       useridList: this.data.app.temporary.LessonUserList,
    //     },
    //     success: res => {
    //       console.log("查询迟到人员列表：", res.data.data);          
    //       let newAbsenceArr = [];  
    //       if (res.data.data) {
    //         res.data.data.latecomers.forEach(item => {
    //           newAbsenceArr.push({
    //             userid: item.userid,
    //             name: item.u_name,
    //             location: item.u_location,
    //             dept: item.group,
    //             info: item.u_class
    //           });
    //         })
    //         this.setData({
    //           absenceUserList: newAbsenceArr,
             
    //         });
    //         console.log("更新data信息===>", {
    //           absenceUserList: newAbsenceArr,
              
    //         });
    //         dd.hideLoading();
    //       } else {
    //         this.setData({
    //           isLoading: false
    //         });
    //         dd.hideLoading();
    //         dd.showToast({ content: "请重新尝试~" });
    //       }
    //     },
    //     fail: err => {
    //       dd.hideLoading();
    //       this.setData({
    //         isLoading: false
    //       });
    //       console.log("lectureDetail  详细信息 请求失败！！！");
    //     },
    //   });
   },

  didUpdate() { },
  didUnmount() { },
  methods: {
    rowClickEvent(event) {
      // console.log(event.currentTarget.dataset.user.name);
      this.props.onGetUserid(event.currentTarget.dataset.user);
    },
    // lower () {
    //   this.props.onUpdate()
    // }

  }
});
