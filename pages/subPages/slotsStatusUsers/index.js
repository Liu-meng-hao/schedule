Page({
  data: {
    app: getApp(),
    week: 1,
    day_of_week: 1,
    section: 1,
    date: "",
    dept_ids: "",
    dayOfWeekText: "",
    tabIndex: 0, // 0=无课 1=有课 2=请假
    loading: false,
    bottomTip: "",
    noneUsers: [],
    haveUsers: [],
    leaveUsers: [],
    noneCount: 0,
    haveCount: 0,
    leaveCount: 0,
    topValues: [0, 0, 0],
    leaveIdSet: {}
  },

  onLoad(query) {
    const week = parseInt(query.week, 10) || 1;
    const day_of_week = parseInt(query.day_of_week, 10) || 1;
    const section = parseInt(query.section, 10) || 1;
    const date = query.date ? decodeURIComponent(query.date) : "";
    const dept_ids = query.dept_ids ? decodeURIComponent(query.dept_ids) : "";
    const defaultTab = parseInt(query.defaultTab, 10);
    const tabIndex = (defaultTab === 0 || defaultTab === 1 || defaultTab === 2) ? defaultTab : 0;
    const dayMap = ["一", "二", "三", "四", "五", "六", "日"];
    this.setData({
      week,
      day_of_week,
      section,
      date,
      dept_ids,
      tabIndex,
      dayOfWeekText: dayMap[Math.max(0, Math.min(6, day_of_week - 1))]
    });
    this.fetchUsers();
  },

  onPanelClickedEvent(index) {
    const tab = parseInt(index, 10);
    if (!(tab === 0 || tab === 1 || tab === 2)) return;
    this.setData({ tabIndex: tab });
  },

  fetchUsers() {
    const outerThis = this;
    outerThis.setData({ loading: true, bottomTip: "加载中..." });
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      outerThis.setData({ loading: false, bottomTip: "加载超时，请重试" });
      dd.showToast({ content: "加载超时" });
    }, 6000);
    dd.httpRequest({
      url: outerThis.data.app.BASE_URL + "/api/attendance/slots/status",
      method: "GET",
      // 容错：404 时服务端可能返回纯文本
      dataType: "text",
      headers: { Authorization: "Bearer " + (outerThis.data.app.authToken || "") },
      data: {
        date: outerThis.data.date || undefined,
        week: outerThis.data.week,
        day_of_week: outerThis.data.day_of_week,
        section: outerThis.data.section,
        dept_ids: outerThis.data.dept_ids || undefined
      },
      success: res => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        let payload = res && res.data;
        if (typeof payload === "string") {
          try { payload = JSON.parse(payload); } catch (e) { payload = null; }
        }
        const data = payload && payload.data;
        const shouldArrive = data && Array.isArray(data.should_arrive) ? data.should_arrive : [];
        const hasCourse = data && Array.isArray(data.has_course) ? data.has_course : [];
        const onLeave = data && Array.isArray(data.on_leave) ? data.on_leave : [];
        const onRestDay = data && Array.isArray(data.on_rest_day) ? data.on_rest_day : [];

        const leaveIdSet = {};
        onLeave.forEach(u => { if (u && u.id != null) leaveIdSet[String(u.id)] = true; });
        const restIdSet = {};
        onRestDay.forEach(u => { if (u && u.id != null) restIdSet[String(u.id)] = true; });
        const noneUsersRaw = (shouldArrive || []).filter(u => u && u.id != null);

        const mapUser = (u) => {
          const idStr = String(u.id);
          let info = "";
          if (restIdSet[idStr]) {
            info = "休息日";
          } else if (leaveIdSet[idStr]) {
            info = "请假";
          }
          return {
            userid: idStr,
            name: u.name || "",
            location: "",
            dept: u.dept_name || u.deptName || u.department || "",
            info: info
          };
        };

        const mergedLeaveUsers = onLeave.concat(onRestDay || []);

        outerThis.setData({
          noneUsers: noneUsersRaw.map(mapUser),
          haveUsers: hasCourse.map(mapUser),
          leaveUsers: mergedLeaveUsers.map(mapUser),
          noneCount: noneUsersRaw.length,
          haveCount: hasCourse.length,
          leaveCount: mergedLeaveUsers.length,
          topValues: [noneUsersRaw.length, hasCourse.length, mergedLeaveUsers.length],
          leaveIdSet: leaveIdSet,
          loading: false,
          bottomTip: "我也是有底线的~ ~ ~"
        });
      },
      fail: () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        outerThis.setData({ loading: false, bottomTip: "加载失败，请重试" });
        dd.showToast({ content: "加载失败" });
      }
    });
  },

  onUserAction(user) {
    if (!user || !user.userid) return;
    dd.showActionSheet({
      title: "选择操作",
      items: ["查看详细信息", "拨打电话"],
      cancelButtonText: "取消",
      success: (res) => {
        if (res.index === 0) {
          dd.navigateTo({
            url: "/pages/subPages/userDetail/index?userid=" + user.userid + "&week=" + this.data.week
          });
        } else if (res.index === 1) {
          dd.callUsers({
            users: [user.userid],
            success: function () { },
            fail: function () { }
          });
        }
      }
    });
  }
});

