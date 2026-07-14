Component({
    mixins: [],
    data: {
        app: getApp()
    },
    props: {
        placeholder: "搜索用户 如:用户名、部门、学院、班级、手机号",
        onGetSearchValue: (userList) => {
            //console.log("搜索框内容为: " + searchValue);
        },
        onClearSearchBox: (e) => {
            //console.log("清除搜索框内容事件触发");
        },
        onFocus: () => { },
        onBlur: () => { },
        onSubmit: (e) => { },
    },
    didMount() { },
    didUpdate() { },
    didUnmount() { },
    methods: {
        formSubmit: function (e) {
            console.log("form发生了submit事件，携带数据为：", e.detail.value, e);
            this.props.onGetSearchValue(e.detail.value.searchValue)
        },
        searchBoxOnSubmit(value) {
            this.doRequest(value);
            this.props.onSubmit(value);
        },
        searchBoxOnSubmitOnInput(value) {
            this.doRequest(value);
        },
        searchBoxOnClear(e) {
            // 清除搜索框内容通知
            this.props.onClearSearchBox(e);
        },
        // 将新接口返回项映射为列表所需字段（兼容 userid、u_name 等）
        mapSearchItem(item) {
            const resolvedId = item.id != null
                ? item.id
                : (item.userid != null ? item.userid : item.user_id);
            const statusValue = item.status != null
                ? item.status
                : (item.attendance_status != null
                    ? item.attendance_status
                    : (item.attendance_enabled != null
                        ? item.attendance_enabled
                        : item.enable_attendance));
            const statusStr = String(statusValue).toLowerCase();
            const attendanceStatusProvided = statusValue != null;
            const attendanceEnabled = statusValue == null
                ? true
                : (statusValue === 1 || statusValue === true || statusStr === "1" || statusStr === "true");
            return {
                userid: resolvedId,
                id: resolvedId,
                u_name: item.name,
                name: item.name,
                u_avatar: item.avatar,
                avatar: item.avatar,
                u_phone: item.phone || "",
                phone: item.phone,
                u_institute: "",
                u_class: "",
                u_location: item.phone ? "手机 " + item.phone : "",
                attendanceEnabled: attendanceEnabled,
                attendanceStatusProvided: attendanceStatusProvided
            };
        },

        // 请求方法：新接口 /api/search (GET)，Header 带 Authorization
        doRequest(value) {
            var outerThis = this;
            var app = outerThis.data.app;
            dd.httpRequest({
                url: app.BASE_URL + "/api/search",
                method: "GET",
                dataType: "json",
                headers: {
                    Authorization: "Bearer " + (app.authToken || "")
                },
                data: {
                    keyword: value,
                    page: 1,
                    page_size: 20
                },
                success: function (res) {
                    var raw = (res.data && res.data.data && res.data.data.items) ? res.data.data.items : [];
                    var userList = raw.map(function (item) { return outerThis.mapSearchItem(item); });
                    if (userList.length === 0) {
                        dd.showToast({ content: "没有找到相关用户哦，换个关键词试试~" });
                    }
                    outerThis.props.onGetSearchValue(userList);
                },
                fail: function (err) {
                    dd.showToast({ content: "查询异常" });
                }
            });
        },

        onFocusEvent() {
            this.props.onFocus();
        },

        onBlurEvent() {
            this.props.onBlur();
        }
    }
});
