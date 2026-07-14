App({
    BASE_URL: "http://106.52.42.194:26665",
    // BASE_URL: "http://127.0.0.1:6367",
    // 河南乐知院教育科技有限公司
    // CORP_ID: "dinge292658c9243df4235c2f4657eb6378f",
    // 智能信息处理创新小组
    // CORP_ID: "dingdef5a6a6a16466a84ac5d6980864d335",
    // 河南乐知数字科技有限公司
    CORP_ID: "dinge3d499868696289affe93478753d9884",
    //河南特觅科网络有限公司
    // CORP_ID: "ding7625646e1d05915a35c2f4657eb6378f",
    //源境AI智能体开发创新实验室
    // CORP_ID: "dinga6f0bb4b5c7ab97624f2f5cc6abecb85",
    AGENT_ID: "", // 请在此处填写您的 AgentID
    TOKEN_STORAGE_KEY: "authToken",
    TOKEN_EXPIRES_AT_KEY: "authTokenExpiresAt",
    USER_STORAGE_KEY: "userInfo",
    CURRENT_SEMESTER_KEY: "currentSemester",
    SCHEDULE_INFO_KEY: "scheduleInfo",
    IS_PRINT_LOG: true,// 是否打印日志
    //当前用户信息
    userInfo: {},
    // 上下文（如登录后由服务端返回），用于存放 tenant_id 等，考勤代签等接口从 context 获取租户 id
    context: {},
    currentSemester: null,
    scheduleInfo: null,
    authToken: "",
    tokenExpiresAt: 0,
    authFailed: false,
    authFailMessage: "",
    systemConfig: {
        // 权限类类                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
        hasAddCoursePower: 0,
        hasModifyCoursePower: 0,
        hasDeleteCoursePower: 0,
        canImportFromOther: 0,
        // 设置类别
        lessonTimes: [
            { startTime: "8:00", endTime: "10:00" },
            { startTime: "10:10", endTime: "12:00" },
            { startTime: "14:30", endTime: "16:20" },
            { startTime: "16:40", endTime: "18:10" },
            { startTime: "19:30", endTime: "21:30" }
        ],
        //当前周
        nowWeek: -1,
        //当前周的月份
        nowMonth: 1,
        //当前周一周的日期
        nowDays: [],
        //筛选页面显示部门列表
        departmentList: [
            // { did: "87654321", dname: "三月家族" },
        ],
        //筛选页面显示地点列表
        locationList: [
            // "咖啡厅"
        ],

        // 课表页面与筛选叶面 周 同步
    },
    //临时存放变量,筛选出的用户userid，代表某次筛选
    temporary: {
        LessonUserList: []
    },
    // 得到每节课的上下课时间（优先用新接口 /api/schedule/info 的缓存，不再请求已废弃的 /sys/getClassTime）
    getLessonTimesRequest(callback_lessonTimes) {
        let appThis = this;
        var lessonTimes = [
            { startTime: "8:00", endTime: "10:00" },
            { startTime: "10:10", endTime: "12:00" },
            { startTime: "14:30", endTime: "16:20" },
            { startTime: "16:40", endTime: "18:10" },
            { startTime: "19:30", endTime: "21:30" }
        ];
        var periods = appThis.scheduleInfo && (
            (Array.isArray(appThis.scheduleInfo.active_periods) && appThis.scheduleInfo.active_periods.length)
                ? appThis.scheduleInfo.active_periods
                : (Array.isArray(appThis.scheduleInfo.periods) && appThis.scheduleInfo.periods.length)
                    ? appThis.scheduleInfo.periods
                    : null
        );
        if (periods && periods.length) {
            lessonTimes = periods.map(function (p) {
                return {
                    startTime: p.Start || p.start || p.start_time || p.startTime || "8:00",
                    endTime: p.End || p.end || p.end_time || p.endTime || "10:00"
                };
            });
            appThis.systemConfig.lessonTimes = lessonTimes;
        } else if (Array.isArray(appThis.systemConfig.lessonTimes) && appThis.systemConfig.lessonTimes.length) {
            lessonTimes = appThis.systemConfig.lessonTimes;
        }
        if (callback_lessonTimes) {
            callback_lessonTimes(lessonTimes);
        }
    },

    // 得到当前周（优先用 /api/semesters/current 缓存或本地计算，不再请求已废弃的 /sys/getWeek）
    getNowWeekRequest(callback_nowWeek) {
        let appThis = this;
        const finalizeWeek = (sem) => {
            var wk = -1;
            if (sem) {
                if (sem.current_week != null && sem.current_week !== undefined) {
                    wk = parseInt(sem.current_week, 10);
                } else if (sem.start_date) {
                    wk = appThis._computeWeekFromStart(sem.start_date, new Date());
                }
            }
            if (!Number.isFinite(wk) || wk < 1) {
                wk = parseInt(appThis.systemConfig.nowWeek, 10);
            }
            if (!Number.isFinite(wk) || wk < 1) {
                wk = 1;
            }
            appThis.systemConfig.nowWeek = wk;
            if (callback_nowWeek) {
                callback_nowWeek(wk);
            }
        };
        if (appThis.currentSemester) {
            finalizeWeek(appThis.currentSemester);
            return;
        }
        dd.getStorage({
            key: appThis.CURRENT_SEMESTER_KEY,
            success: res => {
                if (res && res.data) {
                    appThis.currentSemester = res.data;
                    finalizeWeek(appThis.currentSemester);
                } else {
                    appThis.fetchCurrentSemester(sem => finalizeWeek(sem));
                }
            },
            fail: () => {
                appThis.fetchCurrentSemester(sem => finalizeWeek(sem));
            }
        });
    },
    _computeWeekFromStart(startDateStr, today) {
        var start = new Date(startDateStr);
        if (isNaN(start.getTime())) {
            return -1;
        }
        var day = start.getDay();
        var diffToMonday = day === 0 ? -6 : 1 - day;
        var week1Monday = new Date(start);
        week1Monday.setDate(start.getDate() + diffToMonday);
        week1Monday.setHours(0, 0, 0, 0);
        var todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        var diffMs = todayMidnight - week1Monday;
        var diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
        var week = Math.floor(diffDays / 7) + 1;
        return week < 1 ? 1 : week;
    },

    // 获得某一周的月份和一周的日期（本地根据学期或“本周”计算，不再请求已废弃的 /sys/getDayListByWeek）
    getMonthAndDaysRequest(week, callback_month_days) {
        let appThis = this;
        var weekNum = parseInt(week, 10);
        if (!Number.isFinite(weekNum) || weekNum < 1) {
            weekNum = 1;
        }
        var week1Monday = null;
        if (appThis.currentSemester && appThis.currentSemester.start_date) {
            var start = new Date(appThis.currentSemester.start_date);
            if (!isNaN(start.getTime())) {
                var day = start.getDay();
                var diffToMonday = day === 0 ? -6 : 1 - day;
                week1Monday = new Date(start);
                week1Monday.setDate(start.getDate() + diffToMonday);
                week1Monday.setHours(0, 0, 0, 0);
            }
        }
        if (!week1Monday) {
            var today = new Date();
            var d = today.getDay();
            var diff = d === 0 ? -6 : 1 - d;
            week1Monday = new Date(today);
            week1Monday.setDate(today.getDate() + diff);
            week1Monday.setHours(0, 0, 0, 0);
        }
        var targetMonday = new Date(week1Monday);
        targetMonday.setDate(week1Monday.getDate() + (weekNum - 1) * 7);
        var month = targetMonday.getMonth() + 1;
        var days = [];
        for (var i = 0; i < 7; i++) {
            var d = new Date(targetMonday);
            d.setDate(targetMonday.getDate() + i);
            days.push(d.getDate());
        }
        if (callback_month_days) {
            callback_month_days(month, days);
        }
    },

    /**
     * 统一生成登录请求参数，确保 corpId 来自常量配置。
     * @param {string} authCode - 钉钉临时授权码，用于服务端换取用户身份。
     * @returns {object} 登录接口的请求参数对象。
     * @example
     * const payload = app.getLoginPayload(authCode);
     */
    getLoginPayload(authCode) {
        return {
            auth_code: authCode,
            corp_id: this.CORP_ID
        };
    },

    /**
     * 使用钉钉临时授权码登录并换取后端 JWT。
     * @param {string} authCode - 钉钉临时授权码，用于服务端换取用户身份。
     * @param {(token: string, expiresIn: number, user: object) => void} onSuccess - 登录成功后的回调。
     * @param {(error: object) => void} onFail - 登录失败后的回调。
     * @returns {void}
     * @example
     * app.loginWithAuthCode(authCode, (token, expiresIn, user) => {
     *   app.persistAuthSession(token, expiresIn, user);
     * });
     */
    loginWithAuthCode(authCode, onSuccess, onFail) {
        let appThis = this;
        appThis.authFailed = false;
        appThis.authFailMessage = "";
        appThis.logger([
            "[login] loginWithAuthCode start",
            {
                baseUrl: appThis.BASE_URL,
                corpId: appThis.CORP_ID,
                hasAuthCode: !!authCode,
                authCodeLength: (authCode || "").length
            }
        ]);
        let loginPayload = appThis.getLoginPayload(authCode);
        let loginUrl = appThis.BASE_URL + "/api/auth/login";
        const loginHeaders = {
            "Content-Type": "application/json"
        };
        // 登录接口不需要携带旧 token，避免过期 token 干扰登录
        dd.httpRequest({
            url: loginUrl,
            method: "POST",
            dataType: "json",
            headers: loginHeaders,
            data: JSON.stringify(loginPayload),
            success: function (res) {
                appThis.logger([
                    "[login] loginWithAuthCode success",
                    {
                        status: res && res.status,
                        code: res && res.data && res.data.code
                    }
                ]);
                if (res.data && res.data.code === 0 && res.data.data) {
                    let payload = res.data.data;
                    if (onSuccess) {
                        onSuccess(payload.token, payload.expires_in, payload.user);
                    }
                } else {
                    appThis.authFailed = true;
                    appThis.authFailMessage =
                        (res && res.data && (res.data.message || res.data.error)) || "登录失败";
                    if (onFail) {
                        onFail(res);
                    }
                }
            },
            fail: function (err) {
                appThis.authFailed = true;
                appThis.authFailMessage =
                    (err && (err.errorMessage || err.error)) || "登录失败";
                appThis.logger([
                    "[login] loginWithAuthCode fail",
                    {
                        status: err && err.status,
                        error: err && err.error,
                        errorMessage: err && err.errorMessage
                    }
                ]);
                if (onFail) {
                    onFail(err);
                }
            }
        });
    },

        /**
         * 持久化登录态并同步到全局，便于后续请求携带 Token。
         * @param {string} token - 后端签发的 JWT。
         * @param {number} expiresIn - Token 过期秒数，用于本地过期判断。
         * @param {object} user - 登录返回的用户对象。
         * @returns {void}
         * @example
         * app.persistAuthSession(token, 259200, user);
         */
    persistAuthSession(token, expiresIn, user) {
        let appThis = this;
        appThis.authToken = token;
        appThis.tokenExpiresAt = Date.now() + (parseInt(expiresIn || 0, 10) * 1000);
        appThis.userInfo = user || {};
        appThis.applyRolePowers(appThis.userInfo);
        dd.setStorage({
            key: appThis.TOKEN_STORAGE_KEY,
            data: token
        });
        dd.setStorage({
            key: appThis.TOKEN_EXPIRES_AT_KEY,
            data: appThis.tokenExpiresAt
        });
        dd.setStorage({
            key: appThis.USER_STORAGE_KEY,
            data: appThis.userInfo
        });
    },

    /**
     * 用户第一次登陆进行注册（新后端登录接口）。
     * @returns {void}
     * @example
     * app.registerUser();
     */
    registerUser() {
        var appThis = this;
        appThis.logger(["[login] registerUser start", { corpId: appThis.CORP_ID }]);
        dd.getAuthCode({
            corpId: appThis.CORP_ID,
            success: function (res) {//res:{authCode: 'hYLK98jkf0m'}
                appThis.logger([
                    "[login] getAuthCode success",
                    { authCodeLength: (res && res.authCode || "").length }
                ]);
                appThis.loginWithAuthCode(res.authCode, function (token, expiresIn, user) {
                    appThis.persistAuthSession(token, expiresIn, user);
                    // 登录成功后立即拉取最新用户信息，保证资料与权限最新
                    appThis.syncUserInfoFromDB();
                    dd.hideLoading();
                }, function (err) {
                    appThis.logger([
                        "[login] registerUser loginWithAuthCode fail",
                        {
                            status: err && err.status,
                            error: err && err.error,
                            errorMessage: err && err.errorMessage
                        }
                    ]);
                    let message = "登录失败,请联系管理员";
                    if (err && err.data && err.data.message) {
                        message = err.data.message;
                    } else if (err && err.data && err.data.error) {
                        message = err.data.error;
                    } else if (err && err.originalData) {
                        message = err.originalData;
                    } else if (err && err.status) {
                        message = "登录接口异常，状态码: " + err.status;
                    }
                    dd.showToast({ content: message });
                });
            },
            fail: function (err) {
                appThis.logger([
                    "[login] getAuthCode fail",
                    {
                        error: err && err.error,
                        errorMessage: err && err.errorMessage
                    }
                ]);
                let message = "获取授权码失败";
                if (err && err.errorMessage) {
                    message = err.errorMessage;
                } else if (err && err.error) {
                    message = err.error;
                }
                dd.showToast({ content: message });
            }
        });
    },

    /**
     * 登录后读取数据库的信息同步到本地（新后端需要鉴权）。
     * @returns {void}
     * @example
     * app.syncUserInfoFromDB();
     */
    syncUserInfoFromDB() {
        let appThis = this;
        appThis.logger([
            "[login] syncUserInfoFromDB start",
            { hasToken: !!appThis.authToken }
        ]);
        if (!appThis.authToken) {
            appThis.registerUser();
            return;
        }
        dd.httpRequest({
            url: this.BASE_URL + "/api/users/me",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + appThis.authToken
            },
            success: res => {
                appThis.logger([
                    "[login] syncUserInfoFromDB success",
                    {
                        status: res && res.status,
                        code: res && res.data && res.data.code
                    }
                ]);
                if (res.data && res.data.code === 0 && res.data.data) {
                    dd.setStorage({
                        key: appThis.USER_STORAGE_KEY,
                        data: res.data.data
                    });
                    appThis.userInfo = res.data.data;
                    appThis.applyRolePowers(appThis.userInfo);
                    appThis.initAfterLogin();
                    dd.hideLoading();
                } else {
                    appThis.logger(["[login] syncUserInfoFromDB fallback to registerUser"]);
                    appThis.registerUser();
                }
            },
            fail: () => {
                appThis.logger(["[login] syncUserInfoFromDB fail -> registerUser"]);
                appThis.registerUser();
            }
        });
    },
    /**
     * 登录态与用户信息就绪后的业务初始化入口。
     * @returns {void}
     */
    initAfterLogin() {
        let appThis = this;
        appThis.logger(["[login] initAfterLogin start"]);
        appThis.fetchCurrentSemester();
        appThis.fetchScheduleInfo();
        appThis.fetchDepartments();
    },
    /**
     * 获取当前学期并缓存。
     * @returns {void}
     */
    fetchCurrentSemester(callback) {
        let appThis = this;
        if (!appThis.authToken) {
            if (callback) {
                callback(null);
            }
            return;
        }
        dd.httpRequest({
            url: appThis.BASE_URL + "/api/semesters/current",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + appThis.authToken
            },
            success: res => {
                appThis.logger([
                    "[init] fetchCurrentSemester",
                    { status: res && res.status, code: res && res.data && res.data.code }
                ]);
                if (res.data && res.data.code === 0) {
                    appThis.currentSemester = res.data.data || null;
                    dd.setStorage({
                        key: appThis.CURRENT_SEMESTER_KEY,
                        data: appThis.currentSemester
                    });
                }
                if (callback) {
                    callback(appThis.currentSemester);
                }
            },
            fail: err => {
                appThis.logger([
                    "[init] fetchCurrentSemester fail",
                    { status: err && err.status, error: err && err.error }
                ]);
                if (callback) {
                    callback(null);
                }
            }
        });
    },
    /**
     * 获取作息配置并缓存。
     * @returns {void}
     */
    fetchScheduleInfo() {
        let appThis = this;
        if (!appThis.authToken) {
            return;
        }
        dd.httpRequest({
            url: appThis.BASE_URL + "/api/schedule/info",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + appThis.authToken
            },
            success: res => {
                appThis.logger([
                    "[init] fetchScheduleInfo",
                    { status: res && res.status, code: res && res.data && res.data.code }
                ]);
                if (res.data && res.data.code === 0) {
                    appThis.scheduleInfo = res.data.data || null;
                    dd.setStorage({
                        key: appThis.SCHEDULE_INFO_KEY,
                        data: appThis.scheduleInfo
                    });
                }
            },
            fail: err => {
                appThis.logger([
                    "[init] fetchScheduleInfo fail",
                    { status: err && err.status, error: err && err.error }
                ]);
            }
        });
    },
    /**
     * 根据用户角色设置权限开关（新后端无系统权限接口）。
     * @param {object} user - 当前用户信息。
     */
    applyRolePowers(user) {
        let role = (user && (user.role != null ? user.role : user.ut_type)) || 0;
        // 新后端课程接口仅要求鉴权，默认所有用户可新增/编辑/删除/导入
        this.systemConfig.hasAddCoursePower = 1;
        this.systemConfig.hasModifyCoursePower = 1;
        this.systemConfig.hasDeleteCoursePower = 1;
        this.systemConfig.canImportFromOther = 1;
        // 管理员标记，便于后续功能判断
        this.systemConfig.isAdmin = role > 0;
    },
    /**
     * 拉取部门列表。接口路径为 GET /api/departments（非 /api/admin/departments）。
     */
    fetchDepartments() {
        let appThis = this;
        let role = (appThis.userInfo && (appThis.userInfo.role != null ? appThis.userInfo.role : appThis.userInfo.ut_type)) || 0;
        if (!appThis.authToken || role <= 0) {
            return;
        }
        dd.httpRequest({
            url: appThis.BASE_URL + "/api/departments",
            method: "GET",
            dataType: "text",
            headers: {
                Authorization: "Bearer " + appThis.authToken
            },
            success: res => {
                try {
                    let data = res && res.data;
                    if (typeof data === "string") {
                        try {
                            data = JSON.parse(data);
                        } catch (e) {
                            return;
                        }
                    }
                    if (data && data.code === 0 && data.data) {
                        let list = Array.isArray(data.data)
                            ? data.data
                            : (data.data.items || data.data.list || []);
                        appThis.systemConfig.departmentList = [];
                        list.forEach(item => {
                            appThis.systemConfig.departmentList.push({
                                did: item.id || item.dept_id || item.d_id,
                                dname: item.name || item.dept_name || item.d_name
                            });
                        });
                    }
                } catch (err) {}
            },
            fail: () => {}
        });
    },
    logger(args) {
        if (this.IS_PRINT_LOG) {
            console.log('-------------------------------')
            console.log(...args);
            console.log('-------------------------------')
        }
    },
    //---------------------------------------------------------
    /**
     * 小程序启动入口：恢复缓存登录态并做同步。
     * @param {object} options - 启动参数。
     * @returns {void}
     * @example
     * // 自动触发，无需手动调用
     */
    onLaunch(options) {
        var appThis = this;
        appThis.logger(["[login] onLaunch start"]);
        // 优先使用运行时传入的 corpId 和 agentId，避免本地配置与运行环境不一致
        var runtimeCorpId = options && (options.corpId || (options.query && (options.query.corpId || options.query.corp_id)));
        if (runtimeCorpId) {
            appThis.CORP_ID = runtimeCorpId;
            appThis.logger(["[login] override corpId from launch options", { corpId: appThis.CORP_ID }]);
        }
        var runtimeAgentId = options && (options.agentId || (options.query && options.query.agentId));
        if (runtimeAgentId) {
            appThis.AGENT_ID = runtimeAgentId;
            appThis.logger(["[login] override agentId from launch options", { agentId: appThis.AGENT_ID }]);
        }
        dd.getStorage({
            key: appThis.TOKEN_STORAGE_KEY,
            success: function (tokenRes) {
                appThis.authToken = tokenRes.data || "";
                appThis.logger([
                    "[login] storage token read",
                    { tokenLength: (appThis.authToken || "").length }
                ]);
                dd.getStorage({
                    key: appThis.TOKEN_EXPIRES_AT_KEY,
                    success: function (expiresRes) {
                        appThis.tokenExpiresAt = expiresRes.data || 0;
                        appThis.logger([
                            "[login] storage expiresAt read",
                            { tokenExpiresAt: appThis.tokenExpiresAt, now: Date.now() }
                        ]);
                        dd.getStorage({
                            key: appThis.USER_STORAGE_KEY,
                            success: function (userRes) {
                                if (userRes.data) {
                                    appThis.userInfo = userRes.data;
                                }
                                if (appThis.authToken && appThis.tokenExpiresAt > Date.now()) {
                                    appThis.logger(["[login] token valid -> syncUserInfoFromDB"]);
                                    appThis.syncUserInfoFromDB();
                                } else {
                                    appThis.logger(["[login] token missing/expired -> registerUser"]);
                                    appThis.registerUser();
                                }
                            },
                            fail: function () {
                                if (appThis.authToken && appThis.tokenExpiresAt > Date.now()) {
                                    appThis.logger(["[login] userInfo read fail, token valid -> syncUserInfoFromDB"]);
                                    appThis.syncUserInfoFromDB();
                                } else {
                                    appThis.logger(["[login] userInfo read fail, token invalid -> registerUser"]);
                                    appThis.registerUser();
                                }
                            }
                        });
                    },
                    fail: function () {
                        appThis.logger(["[login] expiresAt read fail -> registerUser"]);
                        appThis.registerUser();
                    }
                });
            },
            fail: function () {
                appThis.logger(["[login] token read fail -> registerUser"]);
                appThis.registerUser();
                dd.setStorage({
                    key: "filterData",
                    data: {
                        dept_checkbox: [],
                        group_checkbox: [],
                        sex_checkbox: [],
                        location_checkbox: [],
                        week_checkbox: [],
                    },
                });
            },
            complete: function () {
                dd.hideLoading();
            }
        });
        // 原 GET /location/getLocationsCondition 已废弃（404），已移除调用。地点列表 systemConfig.locationList 保持为空，待后端提供新接口后再接。
    },
    onShow(options) {
        // 从后台被 scheme 重新打开触发
        // options.query == {number:1}
    }
});
