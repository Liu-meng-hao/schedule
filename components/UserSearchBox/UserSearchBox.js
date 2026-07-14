Component({
    data: {
        userList: [
            /*{
              "id": 17,
              "userid": "15422455524581135",
              "u_name": "刘启春",
              "ut_type": 2,
              "u_location": "校外基地",
              "u_group": 1,
              "u_sit": 1,
              "u_institute": "信息工程学院",
              "u_major": "计算机科学与技术",
              "u_class": "计科185",
              "u_stuid": "20181515114",
              "u_sex": 0,
              "u_phone": "15136406316",
              "u_avatar": "https://static-legacy.dingtalk.com/media/lADPDgQ9rG0g3m7NAz7NAv8_767_830.jpg",
              "u_update": 1597136373629
            }*/
        ],
        app: getApp(),
    },
    props: {
        onClickedUser: (user) => { },
        onClearSearchBox: () => { },
        onFocus: () => { },
        onBlur: () => { },
        onSubmit: (e) => { },
        onLoadingFinished: () => { }
    },
    didMount() { },
    didUpdate() {

    },
    didUnmount() { },
    methods: {
        searchBoxOnSubmit(value) {
            this.doRequest(value);
            this.props.onSubmit();
        },

        searchBoxOnSubmitOnInput(value) {
            this.doRequest(value);
        },

        searchBoxOnClear(e) {
            // 清空列表显示
            this.setData({
                userList: [],
            });
            this.props.onClearSearchBox(e);
        },

        listItemOnClick(e) {
            // console.log("searchBox:listItemOnClick", e);
            // 吐出数据
            this.props.onClickedUser(e.target.dataset.user);
        },

        onFocusEvent() {
            this.props.onFocus();
        },

        onBlurEvent() {
            this.props.onBlur();
        },

        // 将新接口返回项映射为列表展示所需字段（兼容 userid、u_name 等）
        mapSearchItem(item) {
            return {
                userid: item.id,
                id: item.id,
                u_name: item.name,
                name: item.name,
                u_avatar: item.avatar,
                avatar: item.avatar,
                u_phone: item.phone || "",
                phone: item.phone,
                u_institute: "",
                u_class: "",
                u_location: item.phone ? "手机 " + item.phone : ""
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
                    outerThis.setData({
                        userList: userList
                    });
                    if (userList.length === 0) {
                        dd.showToast({ content: "没有找到相关用户哦，换个关键词试试~" });
                    }
                    outerThis.props.onLoadingFinished();
                },
                fail: function (err) {
                    dd.showToast({ content: "查询异常" });
                }
            });
        },
    },



});
