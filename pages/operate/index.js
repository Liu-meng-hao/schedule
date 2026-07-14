Page({
    data: {
        app: getApp(),
        importFromUserMode: false,
        isAdmin: false,
        
        // 基础数据（仅考勤详情）
        weekArray: ["第1周", "第2周", "第3周", "第4周", "第5周", "第6周", "第7周", "第8周", "第9周", "第10周", "第11周", "第12周", "第13周", "第14周", "第15周", "第16周", "第17周", "第18周", "第19周", "第20周"],
        sectionArray: ["第1节", "第2节", "第3节", "第4节", "第5节"],
        dayOfWeekArray: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
        
        // 当前时间信息
        currentTimeText: "加载中...",
        currentWeek: 1,
        currentDay: 1,
        currentSection: 1,

        // 考勤详情使用的时间与部门选择
        slotsWeekIndex: 0,
        slotsSectionIndex: 0,
        slotsDayIndex: 0,
        deptItems: [],
        deptSelectedIds: [],
        deptSelectedNames: [],
        deptSelectOpen: false,

        // 考勤详情 (Admin)
        detailSelectedState: "should",
        detailCounts: { should: 0, absent: 0, late: 0, present: 0, leave: 0 },
        detailSnapshotByState: { should: [], absent: [], late: [], present: [], leave: [] },
        detailUserList: [],
        detailStateLabel: "应到",
        detailError: "",
        detailEmptyHint: "",
        detailLoading: false,
        detailViewMode: "state",
        detailRecordId: null, // 考勤详情 detail 接口返回的 record_id，代签时必传
        // is_finalized：导航栏「考勤 · 实时/固定」+ 副文案两行（上：考勤节次，下：实时/固定时段）
        detailStatusVisible: false,
        detailIsLive: false,
        detailStatusLine1: "",
        detailStatusLine2: "",

        // 用户请假明细弹窗（管理员点击考勤详情-请假列表用户时）
        leaveDetailVisible: false,
        leaveDetailUserId: null,
        leaveDetailUserName: "",
        leaveDetailLoading: false,
        leaveDetailError: "",
        leaveDetailData: null,
        leaveDetailLeaveTypeLabel: { sick_leave: "病假", personal_leave: "事假", annual_leave: "年假", other: "其他" },
    },

    onLoad(query) {
        // 用户展示缓存：GET /api/users/:id 结果复用，避免应到列表与考勤详情重复请求。生命周期与本页一致，离开即释放。
        this._userDisplayCache = Object.create(null);

        // 判断是否为导入模式
        if (query && query.from === "import") {
            this.setData({ importFromUserMode: true });
            dd.setNavigationBar({ title: "导入他人课表" });
            return;
        }
        dd.setNavigationBar({ title: "考勤" });

        // 判断管理员权限
        this.ensureAdminRole();

        // 考勤时段：根据 /api/schedule/info 的 current_mode（学期/假期）使用不同时段
        this.fetchScheduleInfoThenApply();
    },

    onShow() {
        if (!this.data.importFromUserMode) {
            // 每次进入考勤页时拉取最新用户信息并更新管理员身份，避免被新设为管理员后本地角色未刷新
            this.refreshUserInfoAndEnsureAdmin();
            this.applyScheduleInfo();
            this.updateCurrentTimeInfo();
            // 每次显示时拉取部门列表（含考勤显示状态），从部门考勤显示管理返回后筛选项与用户列表会更新
            this.fetchDeptOptionsFromApi();
            this.syncDeptOptions();
            this._applyAttendanceNavTitle(this.data.detailStatusVisible, this.data.detailIsLive);
        }
    },

    // 拉取考勤配置（若无缓存）后应用时段并初始化时间、查询
    fetchScheduleInfoThenApply() {
        const app = this.data.app;
        const done = () => {
            this.applyScheduleInfo();
            this.updateCurrentTimeInfo();
            this.fetchDeptOptionsFromApi();
            this.syncDeptOptions();
            this.fetchAttendanceDetailSnapshot();
        };
        if (app.scheduleInfo && (app.scheduleInfo.active_periods || app.scheduleInfo.periods)) {
            done();
            return;
        }
        dd.httpRequest({
            url: app.BASE_URL + "/api/schedule/info",
            method: "GET",
            dataType: "json",
            headers: { Authorization: "Bearer " + (app.authToken || "") },
            success: res => {
                if (res && res.data && res.data.code === 0 && res.data.data) {
                    app.scheduleInfo = res.data.data;
                    dd.setStorage({ key: app.SCHEDULE_INFO_KEY, data: app.scheduleInfo });
                }
                done();
            },
            fail: () => { done(); }
        });
    },

    // 根据 GET /api/schedule/info 的 current_mode：学期五节课 / 假期上午下午晚上，设置 sectionArray
    applyScheduleInfo() {
        const app = this.data.app;
        const info = app.scheduleInfo || {};
        const periods = (Array.isArray(info.active_periods) && info.active_periods.length)
            ? info.active_periods
            : (Array.isArray(info.periods) && info.periods.length)
                ? info.periods
                : null;
        const sectionArray = periods && periods.length
            ? periods.map((p, i) => p.Name || p.name || `第${i + 1}节`)
            : ["第1节", "第2节", "第3节", "第4节", "第5节"];
        const len = sectionArray.length;
        let slotsSectionIndex = this.data.slotsSectionIndex;
        if (slotsSectionIndex >= len) {
            slotsSectionIndex = Math.max(0, len - 1);
        }
        const payload = { sectionArray };
        if (slotsSectionIndex !== this.data.slotsSectionIndex) {
            payload.slotsSectionIndex = slotsSectionIndex;
        }
        this.setData(payload);
        // 同步 app 的 lessonTimes，供 updateCurrentTimeInfo 计算当前节次
        if (this.data.app.getLessonTimesRequest) {
            this.data.app.getLessonTimesRequest();
        }
    },

    // 确保首次进入时也能判断管理员身份（优先用缓存，缺角色时再拉取）
    ensureAdminRole() {
        const userInfo = this.data.app.userInfo;
        const role = userInfo && (userInfo.role != null ? userInfo.role : userInfo.ut_type);
        if (role != null && role !== "") {
            this.setAdminByRole(role);
            return;
        }
        this.refreshUserInfoAndEnsureAdmin();
    },

    /**
     * 从服务端拉取最新用户信息并更新管理员身份判断。
     * 用于解决：被超级管理员新设为管理员后 token 未过期，本地缓存的角色未更新导致身份判断滞后。
     * 考勤页每次 onShow 时调用，保证进入本页时使用最新角色。
     */
    refreshUserInfoAndEnsureAdmin() {
        const app = this.data.app;
        if (!app.authToken) return;
        dd.httpRequest({
            url: app.BASE_URL + "/api/users/me",
            method: "GET",
            dataType: "json",
            headers: {
                Authorization: "Bearer " + (app.authToken || "")
            },
            success: res => {
                const payload = res && res.data && (res.data.data != null ? res.data.data : res.data);
                const user = payload && payload.user ? payload.user : payload;
                if (user && (res.data && res.data.code === 0)) {
                    app.userInfo = user;
                    dd.setStorage({
                        key: app.USER_STORAGE_KEY || "userInfo",
                        data: user
                    });
                    const fetchedRole = user.role != null ? user.role : user.ut_type;
                    if (fetchedRole != null) {
                        this.setAdminByRole(fetchedRole);
                    }
                }
            }
        });
    },

    setAdminByRole(role) {
        const isAdmin = (typeof role === "string")
            ? role.indexOf("管理员") !== -1
            : (role > 0);
        this.setData({ isAdmin: isAdmin });
    },

    // 更新当前时间信息 (周、星期、节次)
    updateCurrentTimeInfo() {
        const app = this.data.app;
        const now = new Date();
        
        // 1. 获取当前周
        let week = app.systemConfig.nowWeek || 1;
        if (!Number.isFinite(week) || week < 1) {
            week = 1;
        }
        
        // 2. 获取星期 (0-6 -> 1-7, 周日为7)
        let day = now.getDay();
        if (day === 0) day = 7;

        // 3. 计算当前节次
        let section = 1; // 默认为第1节
        const lessonTimes = app.systemConfig.lessonTimes || [];
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        
        // 简单查找当前时间在哪一节课之后，或者正在哪一节
        // 如果在某节课时间内，算该节；如果在课间，算下一节
        for (let i = 0; i < lessonTimes.length; i++) {
            const time = lessonTimes[i];
            const startParts = time.startTime.split(':');
            const endParts = time.endTime.split(':');
            const startMinutes = parseInt(startParts[0]) * 60 + parseInt(startParts[1]);
            const endMinutes = parseInt(endParts[0]) * 60 + parseInt(endParts[1]);

            if (currentMinutes <= endMinutes) {
                section = i + 1;
                break; // 找到最早结束时间晚于当前时间的课程，即为当前或下一节
            }
            // 如果比这一节结束时间还晚，继续检查下一节
            // 如果已经是最后一节，循环结束，section保持为最后一节或lessonTimes.length + 1? 
            // 这里简单处理：如果都晚，设为最后一节
            if (i === lessonTimes.length - 1) {
                section = lessonTimes.length;
            }
        }

        const weekStr = this.data.weekArray[week - 1] || `第${week}周`;
        const dayStr = this.data.dayOfWeekArray[day - 1] || `周${day}`;
        const sectionStr = this.data.sectionArray[section - 1] || `第${section}节`;

        this.setData({
            currentWeek: week,
            currentDay: day,
            currentSection: section,
            currentTimeText: `${weekStr} ${dayStr} ${sectionStr}`,
            
            // 默认选中当前时间
            slotsWeekIndex: week - 1 >= 0 ? week - 1 : 0,
            slotsSectionIndex: section - 1 >= 0 ? section - 1 : 0,
            slotsDayIndex: day - 1 >= 0 ? day - 1 : 0,

        });
    },

    onSlotsWeekChange(e) {
        this.setData({ slotsWeekIndex: parseInt(e.detail.value, 10) });
    },
    onSlotsSectionChange(e) {
        this.setData({ slotsSectionIndex: parseInt(e.detail.value, 10) });
    },
    onSlotsDayChange(e) {
        this.setData({ slotsDayIndex: parseInt(e.detail.value, 10) });
    },
    openDeptSelectModal() {
        this.setData({ deptSelectOpen: true });
    },

    closeDeptSelectModal() {
        this.setData({ deptSelectOpen: false });
    },

    _getDeptStorageKeys() {
        const app = this.data.app || {};
        const user = app.userInfo || {};
        const userId = user.id != null ? String(user.id) : (user.userid != null ? String(user.userid) : "");
        const tenantId = app.context && app.context.tenant_id != null ? String(app.context.tenant_id) : "";
        const scope = [tenantId, userId].filter(Boolean).join("_");
        if (scope) {
            return {
                ids: "attendanceDeptSelectedIds_" + scope,
                names: "attendanceDeptSelectedNames_" + scope
            };
        }
        return {
            ids: "attendanceDeptSelectedIds",
            names: "attendanceDeptSelectedNames"
        };
    },

    _setStorageSyncCompat(key, data) {
        // 兼容不同端/SDK：有的支持 (key, data)，有的要求 ({ key, data })
        try {
            dd.setStorageSync(key, data);
            return true;
        } catch (err1) {
            try {
                dd.setStorageSync({ key: key, data: data });
                return true;
            } catch (err2) {
                return false;
            }
        }
    },

    _getStorageSyncCompat(key) {
        // 兼容不同端/SDK：有的返回原值，有的返回 { data: xxx }
        try {
            const v1 = dd.getStorageSync(key);
            if (v1 && typeof v1 === "object" && Object.prototype.hasOwnProperty.call(v1, "data")) {
                return v1.data;
            }
            return v1;
        } catch (err1) {
            try {
                const v2 = dd.getStorageSync({ key: key });
                if (v2 && typeof v2 === "object" && Object.prototype.hasOwnProperty.call(v2, "data")) {
                    return v2.data;
                }
                return v2;
            } catch (err2) {
                return null;
            }
        }
    },

    _persistDeptSelection(selectedIds, selectedNames) {
        const keys = this._getDeptStorageKeys();
        const ids = Array.isArray(selectedIds) ? selectedIds.map(String).filter(Boolean) : [];
        const names = Array.isArray(selectedNames) ? selectedNames.map(String).filter(Boolean) : [];
        try {
            // 兼容历史：同时写 scoped key 与 legacy key，避免切换版本后读取不到
            this._setStorageSyncCompat(keys.ids, ids);
            this._setStorageSyncCompat(keys.names, names);
            this._setStorageSyncCompat("attendanceDeptSelectedIds", ids);
            this._setStorageSyncCompat("attendanceDeptSelectedNames", names);
        } catch (err) {}
    },

    _restoreDeptSelectionFromStorage() {
        const keys = this._getDeptStorageKeys();
        let selectedIds = [];
        let selectedNames = [];
        try {
            const scopedIds = this._getStorageSyncCompat(keys.ids);
            const scopedNames = this._getStorageSyncCompat(keys.names);
            const legacyIds = this._getStorageSyncCompat("attendanceDeptSelectedIds");
            const legacyNames = this._getStorageSyncCompat("attendanceDeptSelectedNames");
            const parseIds = (v) => Array.isArray(v) ? v.map(String).filter(Boolean) : [];
            const parseNames = (v) => Array.isArray(v) ? v.map(String).filter(Boolean) : [];
            selectedIds = parseIds(scopedIds);
            selectedNames = parseNames(scopedNames);
            if (!selectedIds.length) selectedIds = parseIds(legacyIds);
            if (!selectedNames.length) selectedNames = parseNames(legacyNames);
        } catch (err) {}
        return { selectedIds, selectedNames };
    },

    onDeptCheckboxChange(e) {
        const selectedIds = (e.detail && e.detail.value) ? e.detail.value.map(String) : [];
        const selectedNames = this.data.deptItems
            .filter(item => selectedIds.indexOf(String(item.id)) !== -1)
            .map(item => item.name);
        this.setData({
            deptSelectedIds: selectedIds,
            deptSelectedNames: selectedNames
        });
        // 持久化到本地：关闭后台、重启软件后再次进入考勤页仍恢复为本次所选部门（dd.setStorageSync 为持久化存储）
        this._persistDeptSelection(selectedIds, selectedNames);
    },

    syncDeptOptions() {
        let list = (this.data.app.systemConfig && this.data.app.systemConfig.departmentList) || [];
        if (!list.length) {
            try {
                const cached = this._getStorageSyncCompat("attendanceDepartmentListCache");
                if (Array.isArray(cached) && cached.length) {
                    list = cached;
                    if (this.data.app.systemConfig) {
                        this.data.app.systemConfig.departmentList = cached;
                    }
                    // 从缓存恢复时同步隐藏部门 id 列表（用于用户列表过滤）
                    const hidden = (cached || []).filter(d => d.attendanceVisible === false).map(d => String(d.did != null ? d.did : d.id));
                    if (this.data.app.systemConfig) {
                        this.data.app.systemConfig.hiddenDeptIdsForAttendance = hidden;
                    }
                }
            } catch (err) {}
        }
        // 仅展示考勤显示开启的部门（未配置 attendanceVisible 的视为开启，兼容旧缓存）
        const visibleList = list.filter(item => item.attendanceVisible !== false);
        const items = [];
        visibleList.forEach(item => {
            const id = item.did != null ? item.did : (item.id != null ? item.id : item.dept_id);
            const name = item.dname || item.name || item.dept_name || item.d_name;
            const parentId = item.parent_id != null ? item.parent_id : null;
            if (id != null && name) {
                items.push({ id: String(id), name: name, parentId: parentId != null ? String(parentId) : null });
            }
        });
        let selectedIds = (this.data.deptSelectedIds || []).map(String).filter(Boolean);
        let selectedNames = (this.data.deptSelectedNames || []).map(String).filter(Boolean);
        // 从本地持久化恢复：退出钉钉再进入时，部门列表可能尚未从接口返回，先用缓存列表+已存选中 id 恢复
        const restored = this._restoreDeptSelectionFromStorage();
        if (restored.selectedIds.length > 0) selectedIds = restored.selectedIds;
        if (restored.selectedNames.length > 0) selectedNames = restored.selectedNames;
        if (items.length > 0) {
            // 部门列表就绪后再做有效性校验，避免网络慢/接口失败时把已选状态误清空
            selectedIds = selectedIds.filter(id => items.find(item => item.id === String(id)));
            selectedNames = items.filter(item => selectedIds.indexOf(item.id) !== -1).map(item => item.name);
            this._persistDeptSelection(selectedIds, selectedNames);
        }
        this.setData({
            deptItems: items,
            deptSelectedIds: selectedIds,
            deptSelectedNames: selectedNames
        });
    },

    fetchDeptOptionsFromApi() {
        const outerThis = this;
        const url = outerThis.data.app.BASE_URL + "/api/departments";
        // 使用 dataType: "text" 避免 404 时服务端返回 "404 page not found" 被当 JSON 解析导致 Uncaught (in promise) + JSON parse error
        dd.httpRequest({
            url: url,
            method: "GET",
            dataType: "text",
            headers: { Authorization: "Bearer " + (outerThis.data.app.authToken || "") },
            success: res => {
                try {
                    const status = res && (res.status !== undefined ? res.status : res.statusCode);
                    if (status === 404 || (status != null && (status < 200 || status >= 300))) {
                        outerThis._applyDeptResponse(null, null);
                        return;
                    }
                    let data = res && res.data;
                    if (typeof data === "string") {
                        try {
                            data = JSON.parse(data);
                        } catch (e) {
                            outerThis._applyDeptResponse(null, null);
                            return;
                        }
                    }
                    outerThis._applyDeptResponse({ data: data }, null);
                } catch (err) {
                    outerThis._applyDeptResponse(null, null);
                }
            },
            fail: () => {
                outerThis._applyDeptResponse(null, null);
            }
        });
    },

    _applyDeptResponse(res, onNoDataOrError) {
        try {
            const body = res && res.data;
            if (body && body.code === 10004) {
                if (!this._deptRetried) {
                    this._deptRetried = true;
                    dd.showToast({ content: "权限刷新中，请稍后再试" });
                    if (this.data.app && typeof this.data.app.registerUser === "function") {
                        this.data.app.registerUser();
                    }
                    setTimeout(() => { this.fetchDeptOptionsFromApi(); }, 1200);
                }
                return;
            }
            if (!body || body.code !== 0 || !body.data) {
                if (res == null) {
                    this.syncDeptOptions();
                    dd.showToast({ content: "获取部门列表失败，请稍后重试", type: "none", duration: 2000 });
                }
                if (typeof onNoDataOrError === "function") onNoDataOrError();
                return;
            }
        const rawData = body.data;
        const items = Array.isArray(rawData)
            ? rawData
            : (Array.isArray(rawData.items) ? rawData.items : []);
        if (!items.length) {
            if (typeof onNoDataOrError === "function") onNoDataOrError();
            return;
        }
        const mapped = items.map(item => {
            const did = item.dept_id != null ? item.dept_id : item.id;
            const statusValue = item.status != null
                ? item.status
                : (item.attendance_status != null
                    ? item.attendance_status
                    : (item.attendance_enabled != null
                        ? item.attendance_enabled
                        : item.enable_attendance));
            const statusStr = String(statusValue).toLowerCase();
            const statusEnabled = statusValue === 1
                || statusValue === true
                || statusStr === "1"
                || statusStr === "true";
            const hasStatusField = item.status != null
                || item.attendance_status != null
                || item.attendance_enabled != null
                || item.enable_attendance != null;
            const attendanceVisible = hasStatusField ? statusEnabled : true;
            return {
                did: did,
                dname: item.name || item.dept_name || item.d_name,
                parent_id: item.parent_id,
                attendanceVisible: attendanceVisible
            };
        }).filter(item => item.did != null && item.dname);
        if (mapped.length) {
            if (!this.data.app.systemConfig) this.data.app.systemConfig = {};
            this.data.app.systemConfig.departmentList = mapped;
            this.data.app.systemConfig.hiddenDeptIdsForAttendance = mapped
                .filter(d => d.attendanceVisible === false)
                .map(d => String(d.did));
            try {
                dd.setStorageSync("attendanceDepartmentListCache", mapped);
            } catch (err) {}
            this.syncDeptOptions();
            this.fetchAttendanceDetailSnapshot();
        } else if (typeof onNoDataOrError === "function") {
            onNoDataOrError();
        }
        } catch (err) {
            if (typeof onNoDataOrError === "function") onNoDataOrError();
            this.syncDeptOptions();
        }
    },

    // 将单个用户对象或 id 转为考勤列表项 { user_id, avatar, name, department, dept_ids }（考勤详情通用）
    _mapUserToDisplay(u) {
        if (u == null) {
            return { user_id: null, avatar: "", name: "", department: "", dept_ids: [], check_time: "", check_time_short: "" };
        }
        const id = u.id != null ? u.id : (u.user_id != null ? u.user_id : u.userid);
        const depts = u.departments || [];
        const deptIds = depts.length
            ? depts.map(d => d.dept_id != null ? d.dept_id : d.id).filter(Boolean).map(String)
            : (u.dept_id != null ? [String(u.dept_id)] : (u.dept_ids && Array.isArray(u.dept_ids) ? u.dept_ids.map(String) : []));
        const avatar = u.avatar || u.u_avatar || u.avatar_url || u.photo || u.head_img || u.headimgurl || "";
        const checkTime = u.check_time || u.checkTime || "";
        return {
            user_id: id,
            avatar: avatar,
            name: u.name || u.u_name || (id != null ? "用户" + id : ""),
            department: u.dept_name || u.dept || u.department || u.group || (depts[0] && (depts[0].name || depts[0].dname)) || "",
            dept_ids: deptIds,
            check_time: checkTime,
            check_time_short: this._checkTimeShort(checkTime)
        };
    },

    _checkTimeShort(iso) {
        if (!iso || typeof iso !== "string") return "";
        const d = new Date(iso);
        if (isNaN(d.getTime())) return "";
        return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    },

    /** finalize_at 等 ISO 时间 → yyyy-MM-dd HH:mm */
    _formatFinalizeAtFull(iso) {
        if (!iso || typeof iso !== "string") return "";
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        const y = d.getFullYear();
        const mo = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const h = String(d.getHours()).padStart(2, "0");
        const mi = String(d.getMinutes()).padStart(2, "0");
        return y + "-" + mo + "-" + day + " " + h + ":" + mi;
    },

    /** 接口 slot_time：start/end → 「14:30–16:10」 */
    _formatSlotTimeRange(result) {
        if (!result || typeof result !== "object") return "";
        const st = result.slot_time || result.slotTime;
        if (!st || typeof st !== "object") return "";
        const a = st.start != null ? String(st.start).trim() : "";
        const b = st.end != null ? String(st.end).trim() : "";
        if (a && b) return a + "–" + b;
        if (a) return a + " 起";
        if (b) return "至 " + b;
        return "";
    },

    /** 副文案用：日期 + 节次钟点 → 「2026-03-21 14:30–16:10」 */
    _formatAttendancePeriodLine(dateStr, slotRangeRaw) {
        const d = dateStr ? String(dateStr).trim() : "";
        const s = slotRangeRaw ? String(slotRangeRaw).trim() : "";
        if (d && s) return d + " " + s;
        if (d) return d;
        if (s) return s;
        return "";
    },

    // 导航栏：考勤 · 实时 / 考勤 · 固定（钉钉原生标题仅支持字符串）
    _applyAttendanceNavTitle(visible, isLive) {
        if (this.data.importFromUserMode) return;
        if (!visible) {
            dd.setNavigationBar({ title: "考勤" });
            return;
        }
        dd.setNavigationBar({ title: isLive ? "考勤 · 实时" : "考勤 · 固定" });
    },

    // 根据“当前周/当前星期”与选择周/星期，推算日期（YYYY-MM-DD）
    buildDateForSelection(week, dayOfWeek) {
        let app = this.data.app;
        let startDateStr = app && app.currentSemester && app.currentSemester.start_date;
        let target = null;
        if (startDateStr) {
            let start = new Date(startDateStr);
            if (!isNaN(start.getTime())) {
                let day = start.getDay();
                let diffToMonday = day === 0 ? -6 : 1 - day;
                let week1Monday = new Date(start);
                week1Monday.setDate(start.getDate() + diffToMonday);
                week1Monday.setHours(0, 0, 0, 0);
                let offsetDays = (week - 1) * 7 + (dayOfWeek - 1);
                target = new Date(week1Monday);
                target.setDate(week1Monday.getDate() + offsetDays);
            }
        }
        if (!target) {
            let now = new Date();
            let currentWeek = this.data.currentWeek || 1;
            let currentDay = this.data.currentDay || 1;
            let diffToMonday = currentDay === 7 ? -6 : 1 - currentDay;
            let monday = new Date(now);
            monday.setDate(now.getDate() + diffToMonday);
            monday.setHours(0, 0, 0, 0);
            let offsetDays = (week - currentWeek) * 7 + (dayOfWeek - 1);
            target = new Date(monday);
            target.setDate(monday.getDate() + offsetDays);
        }
        let y = target.getFullYear();
        let m = String(target.getMonth() + 1).padStart(2, "0");
        let d = String(target.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    },

    onAttendanceWeekChange(e) {
        this.setData({ slotsWeekIndex: parseInt(e.detail.value, 10) });
    },
    onAttendanceSectionChange(e) {
        this.setData({ slotsSectionIndex: parseInt(e.detail.value, 10) });
    },

    refreshDetailToCurrent() {
        this.updateCurrentTimeInfo();
        this.fetchAttendanceDetailSnapshot();
    },

    setDetailSnapshotEmpty(message) {
        const empty = { should: [], absent: [], late: [], present: [], leave: [] };
        const counts = { should: 0, absent: 0, late: 0, present: 0, leave: 0 };
        this.setData({
            detailLoading: false,
            detailRecordId: null,
            detailSnapshotByState: empty,
            detailCounts: counts,
            detailUserList: [],
            detailEmptyHint: message || "该时段暂无考勤记录",
            detailError: "",
            detailStatusVisible: false,
            detailIsLive: false,
            detailStatusLine1: "",
            detailStatusLine2: ""
        });
        this._applyAttendanceNavTitle(false, false);
    },

    onDetailStateTap(e) {
        const state = e.currentTarget.dataset.state;
        if (!state) return;
        this.setDetailUserListByState(state);
        this.setData({ detailViewMode: "state" });
    },

    setDetailUserListByState(state) {
        const labels = { should: "应到", absent: "未到", late: "迟到", present: "已到", leave: "请假" };
        const list = (this.data.detailSnapshotByState && this.data.detailSnapshotByState[state]) || [];
        this.setData({
            detailSelectedState: state,
            detailStateLabel: labels[state] || "应到",
            detailUserList: list
        });
    },

    // 周考勤总结：跳转至独立页面（仅管理员/超管），带入当前考勤页已选部门
    onWeeklyRankingTap() {
        if (!this.data.isAdmin) return;
        const ids = (this.data.deptSelectedIds || []).filter(Boolean);
        const names = (this.data.deptSelectedNames || []).filter(Boolean);
        let url = "/pages/subPages/weeklyAttendanceSummaryPage/index";
        if (ids.length) {
            url += "?deptIds=" + encodeURIComponent(ids.join(",")) + "&deptNames=" + encodeURIComponent(names.join(","));
        }
        dd.navigateTo({ url: url });
    },

    // 考勤详情-列表项点击：未到=代签确认弹窗，请假=请假明细弹窗
    onDetailUserItemTap(e) {
        const userId = e.currentTarget.dataset.userId;
        const userName = e.currentTarget.dataset.userName || "";
        const isRestDay = e.currentTarget.dataset.restDay === true || e.currentTarget.dataset.restDay === "true";
        if (userId == null || userId === "") return;
        const state = this.data.detailSelectedState;
        if (state === "leave") {
            if (isRestDay) {
                dd.showToast({ content: "休息日无需查看请假明细" });
                return;
            }
            if (!this.data.isAdmin) {
                dd.showToast({ content: "仅管理员可查看请假明细" });
                return;
            }
            this.setData({
                leaveDetailVisible: true,
                leaveDetailUserId: userId,
                leaveDetailUserName: userName,
                leaveDetailData: null,
                leaveDetailError: ""
            });
            this.fetchUserLeaveDetail(userId);
            return;
        }
        // 管理员在「未到(not_arrived)/迟到(late)」列表行上可触发代签
        if ((state === "absent" || state === "late") && this.data.isAdmin) {
            this.showSignConfirm(userId, userName);
        }
    },

    // 考勤代签：弹窗确认后 POST /api/attendance/record/sign，成功后立即清空列表并重新拉取（避免旧列表闪现）
    showSignConfirm(userId, userName) {
        const outerThis = this;
        const uid = parseInt(userId, 10);
        if (!Number.isFinite(uid)) {
            dd.showToast({ content: "用户信息有误" });
            return;
        }
        dd.confirm({
            title: "考勤代签",
            content: "确认为「" + (userName || "该用户") + "」修改考勤状态（代签）吗？",
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            success(result) {
                if (!result.confirm) return;
                outerThis.doAttendanceSign([uid]);
            }
        });
    },

    // 考勤代签：POST /api/attendance/record/sign
    // Body: date、section、target_user_ids；返回 success_ids / failed_ids
    doAttendanceSign(targetUserIds) {
        const outerThis = this;
        const app = this.data.app;
        const week = this.data.slotsWeekIndex + 1;
        const day_of_week = this.data.slotsDayIndex + 1;
        const section = this.data.slotsSectionIndex + 1;
        const date = this.buildDateForSelection(week, day_of_week);
        if (!date || !section) {
            dd.showToast({ content: "请先查询考勤详情后再代签" });
            return;
        }
        dd.showLoading({ content: "提交中..." });
        // 代签接口请求体示例：{ "date": "2026-03-25", "section": 1, "target_user_ids": [1] }
        const body = {
            date: String(date),
            section: parseInt(section, 10),
            target_user_ids: targetUserIds.map(id => parseInt(id, 10)).filter(Number.isFinite)
        };
        dd.httpRequest({
            url: app.BASE_URL + "/api/attendance/record/sign",
            method: "POST",
            dataType: "json",
            data: JSON.stringify(body),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (app.authToken || "")
            },
            success(res) {
                dd.hideLoading();
                const payload = res && res.data;
                if (!payload || payload.code !== 0) {
                    const msg = (payload && payload.message) || "代签失败";
                    dd.showToast({
                        content: msg,
                        duration: /权限|不足|没有权限/.test(msg) ? 3500 : 2000
                    });
                    // 若为权限类错误，刷新本地用户信息，下次进入本页时身份判断会更新；若仍失败建议用户重新登录
                    if (payload && payload.message && /权限|不足|没有权限/.test(payload.message)) {
                        outerThis.refreshUserInfoAndEnsureAdmin();
                    }
                    return;
                }
                const data = payload.data || {};
                const successIds = Array.isArray(data.success_ids) ? data.success_ids : [];
                const failedIds = Array.isArray(data.failed_ids) ? data.failed_ids : [];
                if (failedIds.length > 0 && successIds.length === 0) {
                    dd.showToast({ content: "代签失败" });
                    return;
                }
                if (successIds.length > 0) {
                    const msg = failedIds.length > 0
                        ? "部分成功：" + successIds.length + " 人成功，" + failedIds.length + " 人失败"
                        : "代签成功";
                    dd.showToast({ content: msg, type: "success" });
                    outerThis.applySignSuccessToSnapshot(successIds);
                    outerThis.setData({ detailLoading: true, detailUserList: [], detailError: "", detailEmptyHint: "" });
                    outerThis.fetchAttendanceDetailSnapshot();
                }
            },
            fail() {
                dd.hideLoading();
                dd.showToast({ content: "代签失败，请重试" });
            }
        });
    },

    // 代签成功后：将 successIds 对应用户从「未到/迟到」移至「已到」，更新各状态列表
    applySignSuccessToSnapshot(successIds) {
        const idSet = new Set(successIds.map(String));
        const snapshot = this.data.detailSnapshotByState || { should: [], absent: [], late: [], present: [], leave: [] };
        const state = this.data.detailSelectedState || "absent";
        const sourceKey = state === "late" ? "late" : "absent"; // 仅支持 absent/late 触发代签
        const sourceList = Array.isArray(snapshot[sourceKey]) ? snapshot[sourceKey] : [];
        const present = Array.isArray(snapshot.present) ? snapshot.present : [];
        const moved = sourceList.filter(item => idSet.has(String(item.user_id != null ? item.user_id : item.id)));
        const newSource = sourceList.filter(item => !idSet.has(String(item.user_id != null ? item.user_id : item.id)));
        const newPresent = [...present, ...moved];
        const counts = { ...this.data.detailCounts };
        counts[sourceKey] = (counts[sourceKey] || 0) - moved.length;
        counts.present = (counts.present || 0) + moved.length;

        const newSnapshot = { ...snapshot, [sourceKey]: newSource, present: newPresent };
        const newList = state === "present"
            ? newPresent
            : (state === sourceKey ? newSource : (newSnapshot[state] || []));

        this.setData({
            detailSnapshotByState: newSnapshot,
            detailCounts: counts,
            detailUserList: newList,
            detailEmptyHint:
                state === "absent" && newSource.length === 0 ? "该时段暂无未到人员"
                : (state === "late" && newSource.length === 0 ? "该时段暂无迟到人员" : "")
        });
    },

    // 考勤详情-请假状态下点击用户：仅管理员可查看该用户请假明细（由 onDetailUserItemTap 统一入口调用）
    onDetailLeaveUserTap(e) {
        this.onDetailUserItemTap(e);
    },

    fetchUserLeaveDetail(userId) {
        const outerThis = this;
        const week = this.data.slotsWeekIndex + 1;
        const day_of_week = this.data.slotsDayIndex + 1;
        const section = this.data.slotsSectionIndex + 1;
        const date = this.buildDateForSelection(week, day_of_week);

        this.setData({ leaveDetailLoading: true, leaveDetailError: "" });

        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/attendance/slots/users/" + userId + "/leave",
            method: "GET",
            dataType: "json",
            data: { date: date, week: week, section: section },
            headers: { Authorization: "Bearer " + (this.data.app.authToken || "") },
            success(res) {
                outerThis.setData({ leaveDetailLoading: false });
                const body = res && res.data;
                if (!body || body.code !== 0) {
                    outerThis.setData({
                        leaveDetailError: (body && body.message) ? body.message : "获取请假明细失败",
                        leaveDetailData: null
                    });
                    return;
                }
                const data = body.data || body;
                const typeLabel = { sick_leave: "病假", personal_leave: "事假", annual_leave: "年假", other: "其他" };
                const items = (data.items || []).map(item => {
                    const sec = item.duration_seconds;
                    let durationText = "";
                    if (sec != null && sec >= 0) {
                        const h = Math.floor(sec / 3600);
                        const m = Math.floor((sec % 3600) / 60);
                        durationText = (h ? h + "小时" : "") + (m ? m + "分钟" : "") || "0分钟";
                    }
                    const fmt = (iso) => {
                        if (!iso || typeof iso !== "string") return "";
                        const d = new Date(iso);
                        if (isNaN(d.getTime())) return iso;
                        const y = d.getFullYear(), M = String(d.getMonth() + 1).padStart(2, "0"), D = String(d.getDate()).padStart(2, "0");
                        const h = String(d.getHours()).padStart(2, "0"), m = String(d.getMinutes()).padStart(2, "0");
                        return y + "-" + M + "-" + D + " " + h + ":" + m;
                    };
                    return {
                        ...item,
                        durationText,
                        startTimeShort: fmt(item.start_at),
                        endTimeShort: fmt(item.end_at),
                        leaveTypeLabel: typeLabel[item.leave_type] || item.leave_type || "其他"
                    };
                });
                outerThis.setData({
                    leaveDetailData: { ...data, items },
                    leaveDetailError: ""
                });
            },
            fail(err) {
                outerThis.setData({
                    leaveDetailLoading: false,
                    leaveDetailError: (err && err.errorMessage) ? err.errorMessage : "请求失败",
                    leaveDetailData: null
                });
            }
        });
    },

    closeLeaveDetailModal() {
        this.setData({
            leaveDetailVisible: false,
            leaveDetailUserId: null,
            leaveDetailUserName: "",
            leaveDetailData: null,
            leaveDetailError: ""
        });
    },

    // 考勤详情：仅支持当前及过去的时段，未来时段不请求接口并提示
    isDetailSelectionFuture() {
        const week = this.data.slotsWeekIndex + 1;
        const day_of_week = this.data.slotsDayIndex + 1;
        const section = this.data.slotsSectionIndex + 1;
        const dateStr = this.buildDateForSelection(week, day_of_week);
        const now = new Date();
        const todayStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        if (dateStr > todayStr) return true;
        if (dateStr < todayStr) return false;
        const curSection = this.data.currentSection != null ? this.data.currentSection : 1;
        return section > curSection;
    },

    // 考勤详情：GET /api/attendance/record/detail，参数 date/week/section，可选 dept_ids（与前端筛选一致时可传）
    fetchAttendanceDetailSnapshot() {
        const outerThis = this;
        const week = this.data.slotsWeekIndex + 1;
        const day_of_week = this.data.slotsDayIndex + 1;
        const section = this.data.slotsSectionIndex + 1;
        const date = this.buildDateForSelection(week, day_of_week);
        const selectedDeptIds = (this.data.deptSelectedIds || []).filter(Boolean).map(String);

        if (this.isDetailSelectionFuture()) {
            this.setDetailSnapshotEmpty("仅支持查看当前及过去的考勤记录，请选择当前或过去时段");
            return;
        }

        // 立即清空列表并显示加载态，避免旧列表继续显示；清除上次实时/固定标记，防止误导
        this.setData({
            detailLoading: true,
            detailUserList: [],
            detailError: "",
            detailEmptyHint: "",
            detailStatusVisible: false,
            detailIsLive: false,
            detailStatusLine1: "",
            detailStatusLine2: ""
        });
        this._applyAttendanceNavTitle(false, false);

        const query = { date: date, week: week, section: section };
        if (selectedDeptIds.length > 0) {
            query.dept_ids = selectedDeptIds.join(",");
        }

        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/attendance/record/detail",
            method: "GET",
            dataType: "json",
            data: query,
            headers: { Authorization: "Bearer " + (this.data.app.authToken || "") },
            success(res) {
                let result = null;
                if (res && res.data != null) {
                    if (res.data.code != null && res.data.code !== 0) {
                        if (res.data.code === 30001) {
                            outerThis.setDetailSnapshotEmpty(res.data.message || "该时段暂无考勤记录（未来时段无记录）");
                            return;
                        }
                        outerThis.setData({
                            detailLoading: false,
                            detailError: res.data.message || "接口返回异常",
                            detailStatusVisible: false,
                            detailIsLive: false,
                            detailStatusLine1: "",
                            detailStatusLine2: ""
                        });
                        outerThis._applyAttendanceNavTitle(false, false);
                        return;
                    }
                    result = res.data.data || res.data;
                }
                if (!result || typeof result !== "object") {
                    outerThis.setDetailSnapshotEmpty("无数据");
                    return;
                }
                const resData = res && res.data ? res.data : null;
                try {
                    outerThis.normalizeDetailSnapshot(result, selectedDeptIds, resData);
                } catch (e) {
                    outerThis.setDetailSnapshotEmpty("处理数据失败");
                }
            },
            fail(err) {
                outerThis.setData({
                    detailLoading: false,
                    detailError: (err && err.errorMessage) ? err.errorMessage : "请求失败",
                    detailStatusVisible: false,
                    detailIsLive: false,
                    detailStatusLine1: "",
                    detailStatusLine2: ""
                });
                outerThis._applyAttendanceNavTitle(false, false);
            }
        });
    },

    normalizeDetailSnapshot(result, selectedDeptIds, resData) {
        const users = result.users || {};
        const stats = result.statistics || {};
        const hiddenDeptIds = (this.data.app.systemConfig && this.data.app.systemConfig.hiddenDeptIdsForAttendance) || [];
        const keyMap = [
            { apiKey: "should_attend", state: "should" },
            { apiKey: "not_arrived", state: "absent" },
            { apiKey: "late", state: "late" },
            { apiKey: "on_time", state: "present" },
            { apiKey: "leave", state: "leave" }
        ];
        const snapshotByState = { should: [], absent: [], late: [], present: [], leave: [] };
        const counts = {
            should: stats.should_attend != null ? stats.should_attend : 0,
            absent: stats.not_arrived != null ? stats.not_arrived : 0,
            late: stats.late != null ? stats.late : 0,
            present: stats.on_time != null ? stats.on_time : 0,
            leave: stats.leave != null ? stats.leave : 0
        };
        const raw = resData || result;
        let recordId = (result.record_id != null ? result.record_id : null)
            || (result.id != null ? result.id : null)
            || (result.recordId != null ? result.recordId : null)
            || (raw.record_id != null ? raw.record_id : null)
            || (raw.id != null ? raw.id : null)
            || (raw.recordId != null ? raw.recordId : null);
        if (recordId === 0 || recordId === "0") recordId = null;

        let userStatusMap = null;
        try {
            const normalizeMap = (val) => {
                if (val == null) return null;
                if (typeof val === "string") {
                    try { return JSON.parse(val); } catch (e) { return null; }
                }
                return (val && typeof val === "object" && !Array.isArray(val)) ? val : null;
            };
            const v = normalizeMap(dd.getStorageSync("attendanceUserStatusMapV2"))
                || normalizeMap(dd.getStorageSync("attendanceUserStatusMap"));
            if (v && typeof v === "object" && !Array.isArray(v)) userStatusMap = v;
        } catch (e) {}

        keyMap.forEach(({ apiKey, state: s }) => {
            const rawArr = users[apiKey];
            const arr = Array.isArray(rawArr)
                ? rawArr
                : (rawArr && Array.isArray(rawArr.items) ? rawArr.items : (rawArr && Array.isArray(rawArr.list) ? rawArr.list : []));
            let list = arr.map(item => {
                if (item == null) return this._mapUserToDisplay({});
                if (typeof item === "number" || typeof item === "string") return this._mapUserToDisplay({ id: item, user_id: item });
                return this._mapUserToDisplay(item);
            });
            if (selectedDeptIds.length > 0) {
                const selectedNames = (this.data.deptSelectedNames || []).map(String).filter(Boolean);
                const canFilterByDept = list.some(item =>
                    (item && item.dept_ids && item.dept_ids.length)
                    || (item && item.department && String(item.department).trim())
                );
                // 后端未返回部门信息时，避免把有数据的列表全部过滤为空
                if (canFilterByDept) {
                    list = list.filter(item => {
                        const matchById = (item.dept_ids && item.dept_ids.length) && item.dept_ids.some(did => selectedDeptIds.indexOf(String(did)) !== -1);
                        if (matchById) return true;
                        if (!selectedNames.length) return false;
                        const deptStr = (item.department || "").trim();
                        return deptStr && selectedNames.some(n => n && (deptStr === n || deptStr.indexOf(n) !== -1 || n.indexOf(deptStr) !== -1));
                    });
                }
            }
            if (hiddenDeptIds.length > 0) {
                list = list.filter(u => {
                    if (!u.dept_ids || !u.dept_ids.length) return true;
                    return !u.dept_ids.some(did => hiddenDeptIds.indexOf(String(did)) !== -1);
                });
            }
            if (userStatusMap) {
                list = list.filter(u => {
                    const uid = u && (u.user_id != null ? u.user_id : u.id);
                    if (uid == null) return true;
                    const enabled = userStatusMap[String(uid)];
                    return enabled == null ? true : !!enabled;
                });
            }
            snapshotByState[s] = list;
            counts[s] = list.length;
        });

        // rest_day：算入“请假”里，但需要高亮标记为休息日
        const rawRest = users.rest_day || users.restDay;
        const restArr = Array.isArray(rawRest)
            ? rawRest
            : (rawRest && Array.isArray(rawRest.items) ? rawRest.items : (rawRest && Array.isArray(rawRest.list) ? rawRest.list : []));
        if (restArr && restArr.length) {
            let restList = restArr.map(item => {
                let display;
                if (item == null) display = this._mapUserToDisplay({});
                else if (typeof item === "number" || typeof item === "string") display = this._mapUserToDisplay({ id: item, user_id: item });
                else display = this._mapUserToDisplay(item);
                return { ...display, _restDay: true };
            });
            // 应用与其他状态一致的部门/隐藏部门/用户状态过滤
            if (selectedDeptIds.length > 0) {
                const selectedNames = (this.data.deptSelectedNames || []).map(String).filter(Boolean);
                const canFilterByDept = restList.some(item =>
                    (item && item.dept_ids && item.dept_ids.length)
                    || (item && item.department && String(item.department).trim())
                );
                if (canFilterByDept) {
                    restList = restList.filter(item => {
                        const matchById = (item.dept_ids && item.dept_ids.length) && item.dept_ids.some(did => selectedDeptIds.indexOf(String(did)) !== -1);
                        if (matchById) return true;
                        if (!selectedNames.length) return false;
                        const deptStr = (item.department || "").trim();
                        return deptStr && selectedNames.some(n => n && (deptStr === n || deptStr.indexOf(n) !== -1 || n.indexOf(deptStr) !== -1));
                    });
                }
            }
            if (hiddenDeptIds.length > 0) {
                restList = restList.filter(u => {
                    if (!u.dept_ids || !u.dept_ids.length) return true;
                    return !u.dept_ids.some(did => hiddenDeptIds.indexOf(String(did)) !== -1);
                });
            }
            if (userStatusMap) {
                restList = restList.filter(u => {
                    const uid = u && (u.user_id != null ? u.user_id : u.id);
                    if (uid == null) return true;
                    const enabled = userStatusMap[String(uid)];
                    return enabled == null ? true : !!enabled;
                });
            }
            snapshotByState.leave = [...(snapshotByState.leave || []), ...restList];
            counts.leave = (snapshotByState.leave || []).length;
        }

        const state = this.data.detailSelectedState || "should";
        const list = snapshotByState[state];

        const fin = result.is_finalized;
        let detailStatusVisible = false;
        let detailIsLive = false;
        let detailStatusLine1 = "";
        let detailStatusLine2 = "";
        const slotRange = this._formatSlotTimeRange(result);
        const dateStr = result.date != null ? String(result.date).trim() : "";
        const periodLine = this._formatAttendancePeriodLine(dateStr, slotRange);
        const sectionLine = periodLine ? ("考勤节次：" + periodLine) : "";
        if (fin === false) {
            detailStatusVisible = true;
            detailIsLive = true;
            detailStatusLine1 = sectionLine;
            detailStatusLine2 = sectionLine
                ? "实时时段：未锁定，人数随打卡变化"
                : "实时时段：未锁定，人数随打卡变化（查询可刷新）";
        } else if (fin === true) {
            detailStatusVisible = true;
            detailIsLive = false;
            const fa = result.finalize_at != null ? result.finalize_at : result.finalizeAt;
            const lockT = fa ? this._formatFinalizeAtFull(String(fa)) : "";
            detailStatusLine1 = sectionLine;
            detailStatusLine2 = lockT
                ? ("固定时段：自 " + lockT + " 起")
                : "固定时段：已锁定（无锁定时间）";
        }

        this._applyAttendanceNavTitle(detailStatusVisible, detailIsLive);

        this.setData({
            detailLoading: false,
            detailRecordId: recordId,
            detailSnapshotByState: snapshotByState,
            detailCounts: counts,
            detailUserList: list,
            detailStateLabel: { should: "应到", absent: "未到", late: "迟到", present: "已到", leave: "请假" }[state],
            detailError: "",
            detailEmptyHint: "",
            detailStatusVisible,
            detailIsLive,
            detailStatusLine1,
            detailStatusLine2
        });
        this.enrichDetailSnapshotAvatars();
    },


    // 考勤详情：对无头像的项在后台按 GET /api/users/:id 补全，有限并发，不阻塞首屏。
    // 快照接口当前只返回 id/name/dept_name，不包含 avatar，故无头像时都请求用户详情以展示头像。按 userId 去重，同一人只请求一次，返回后更新其在各状态下的展示。与应到列表共用 _userDisplayCache，避免重复请求。
    enrichDetailSnapshotAvatars() {
        const byState = this.data.detailSnapshotByState;
        if (!byState || typeof byState !== "object") return;
        const cache = this._userDisplayCache || {};
        const userIdToPositions = {};
        ["should", "absent", "late", "present", "leave"].forEach(s => {
            const list = byState[s];
            if (!Array.isArray(list)) return;
            list.forEach((item, index) => {
                const uid = item && (item.user_id != null ? item.user_id : item.id);
                const noAvatar = !(item && item.avatar && item.avatar.trim());
                if (uid != null && noAvatar) {
                    if (!userIdToPositions[uid]) userIdToPositions[uid] = [];
                    userIdToPositions[uid].push({ state: s, index });
                }
            });
        });
        const allUserIds = Object.keys(userIdToPositions);
        if (allUserIds.length === 0) return;
        const currentState = this.data.detailSelectedState;
        const outerThis = this;
        let next = { ...byState };
        let detailUserList = this.data.detailUserList;
        allUserIds.forEach(uid => {
            if (!cache[uid]) return;
            const display = cache[uid];
            (userIdToPositions[uid] || []).forEach(({ state, index }) => {
                if (!next[state]) return;
                const list = (next[state] || []).slice();
                if (index < list.length) {
                    const prev = list[index] || {};
                    const ct = (display.check_time && String(display.check_time).trim()) ? display.check_time : (prev.check_time || "");
                    list[index] = {
                        ...prev,
                        ...display,
                        check_time: ct,
                        check_time_short: ct ? outerThis._checkTimeShort(ct) : (prev.check_time_short || ""),
                        avatar: (display.avatar && String(display.avatar).trim()) ? display.avatar : (prev.avatar || ""),
                        _restDay: prev._restDay
                    };
                    next = { ...next, [state]: list };
                    if (currentState === state) detailUserList = list;
                }
            });
        });
        const hasCached = allUserIds.some(uid => cache[uid]);
        if (hasCached) this.setData({ detailSnapshotByState: next, detailUserList });
        const tasks = allUserIds.filter(uid => !cache[uid]).map(userId => ({
            userId: Number(userId) || userId,
            positions: userIdToPositions[userId]
        }));
        if (tasks.length === 0) return;
        const baseUrl = this.data.app.BASE_URL;
        const token = this.data.app.authToken || "";
        const recordId = this.data.detailRecordId;
        const self = this;
        const CONCURRENCY = 6;
        const MAX_ENRICH = 80;
        const toRun = tasks.slice(0, MAX_ENRICH);
        let running = 0;
        const run = () => {
            if (toRun.length === 0 || running >= CONCURRENCY) return;
            const t = toRun.shift();
            if (!t || !t.positions || !t.positions.length) return;
            running++;
            dd.httpRequest({
                url: baseUrl + "/api/users/" + t.userId,
                method: "GET",
                dataType: "json",
                headers: { Authorization: "Bearer " + token },
                success(res) {
                    const body = res && res.data;
                    const user = (body && body.data) || body;
                    const u = (user && user.user) || user;
                    const display = self._mapUserToDisplay(u || { id: t.userId, user_id: t.userId });
                    if (self._userDisplayCache) self._userDisplayCache[t.userId] = display;
                    if (recordId !== self.data.detailRecordId) { running--; run(); return; }
                    const byState2 = self.data.detailSnapshotByState;
                    if (!byState2) { running--; run(); return; }
                    let next = { ...byState2 };
                    const currentState = self.data.detailSelectedState;
                    let detailUserList = self.data.detailUserList;
                    t.positions.forEach(({ state, index }) => {
                        if (!next[state]) return;
                        const list = (next[state] || []).slice();
                        if (index < list.length) {
                            const prev = list[index] || {};
                            const ct = (display.check_time && String(display.check_time).trim()) ? display.check_time : (prev.check_time || "");
                            const merged = {
                                ...prev,
                                ...display,
                                check_time: ct,
                                check_time_short: ct ? self._checkTimeShort(ct) : (prev.check_time_short || ""),
                                avatar: (display.avatar && String(display.avatar).trim()) ? display.avatar : (prev.avatar || ""),
                                _restDay: prev._restDay
                            };
                            list[index] = merged;
                            next = { ...next, [state]: list };
                            if (currentState === state) detailUserList = list;
                        }
                    });
                    self.setData({ detailSnapshotByState: next, detailUserList });
                    running--;
                    run();
                },
                fail() {
                    running--;
                    run();
                }
            });
            run();
        };
        for (let i = 0; i < CONCURRENCY; i++) run();
    },

    // 复制考勤情况：GET /api/attendance/record/text，直接使用 data.full_text，前端不拼装模板
    copyAttendanceText() {
        const week = this.data.slotsWeekIndex + 1;
        const day_of_week = this.data.slotsDayIndex + 1;
        const section = this.data.slotsSectionIndex + 1;
        const dateStr = this.buildDateForSelection(week, day_of_week);

        if (this.isDetailSelectionFuture()) {
            dd.showToast({ content: "仅支持复制当前及过去的考勤记录" });
            return;
        }

        const query = { date: dateStr, week: week, section: section };
        const selectedDeptIds = (this.data.deptSelectedIds || []).filter(Boolean).map(String);
        if (selectedDeptIds.length > 0) {
            query.dept_ids = selectedDeptIds.join(",");
        }

        dd.showLoading({ content: "获取中..." });
        dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/attendance/record/text",
            method: "GET",
            dataType: "json",
            data: query,
            headers: { Authorization: "Bearer " + (this.data.app.authToken || "") },
            success(res) {
                dd.hideLoading();
                const payload = res && res.data;
                if (!payload || payload.code !== 0 || !payload.data) {
                    dd.showToast({ content: (payload && payload.message) || "获取考勤文本失败" });
                    return;
                }
                const data = payload.data;
                let text = data.full_text != null ? String(data.full_text).trim() : "";
                if (!text) {
                    dd.showToast({ content: "暂无考勤数据可复制" });
                    return;
                }
                dd.setClipboard({
                    text: text,
                    success() {
                        dd.showToast({ content: "已复制考勤情况", type: "success" });
                    },
                    fail() {
                        dd.showToast({ content: "复制失败" });
                    }
                });
            },
            fail() {
                dd.hideLoading();
                dd.showToast({ content: "获取考勤文本失败" });
            }
        });
    },

    // User Search Box Event Handlers (Import Mode)
    searchBoxItemClickEvent(user) {
        let outerThis = this;
        if (this.data.importFromUserMode) {
            let name = (user && (user.u_name || user.name)) || "Ta";
            dd.confirm({
                title: "导入课表",
                content: "是否要导入" + name + "的课表？",
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                success: function (res) {
                    if (res.confirm) {
                        outerThis.doCopyFromUser(user);
                    }
                }
            });
            return;
        }
        dd.navigateTo({
            url: "/pages/subPages/userDetail/index?userid=" + user.userid + "&week=" + this.data.app.systemConfig.nowWeek
        });
    },

    doCopyFromUser(user) {
        let outerThis = this;
        let userId = user && (user.userid != null ? user.userid : user.id);
        if (userId == null || userId === "") {
            dd.showToast({ content: "用户信息有误" });
            return;
        }
        let sourceUserId = parseInt(userId, 10);
        if (!Number.isFinite(sourceUserId)) {
            dd.showToast({ content: "用户信息有误" });
            return;
        }
        dd.showLoading({ content: "导入中..." });
        var copyReq = dd.httpRequest({
            url: this.data.app.BASE_URL + "/api/schedules/copy_from_user",
            method: "POST",
            dataType: "json",
            data: JSON.stringify({ source_user_id: sourceUserId }),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (this.data.app.authToken || "")
            },
            success: function (res) {
                dd.hideLoading();
                let payload = null;
                if (res && res.data != null) {
                    if (typeof res.data === "object") {
                        payload = res.data;
                    } else if (typeof res.data === "string") {
                        try {
                            payload = JSON.parse(res.data);
                        } catch (e) {
                            payload = null;
                        }
                    }
                }
                let ok = (res && res.status === 200) && (payload == null || payload.code === 0 || payload.code === 200);
                if (ok) {
                    dd.showToast({ content: "导入成功" });
                } else {
                    dd.showToast({ content: (payload && payload.message) || "导入失败" });
                }
            },
            fail: function (err) {
                dd.hideLoading();
                var msg = (err && err.errorMessage) ? err.errorMessage : "导入失败";
                dd.showToast({ content: msg });
            }
        });
        if (copyReq && typeof copyReq.catch === "function") {
            copyReq.catch(function () {});
        }
    },

    onSearchBoxSubmitEvent(value) {
        console.log("开始搜索。。。");
        dd.showLoading({ content: "加载中..." });
    },
    onLoadingFinishedEvent() {
        console.log("查询完成");
        dd.hideLoading();
    },
    onClearSearchBoxEvent() {},
    onSearchBoxFocusEvent() {},
    onSearchBoxBlurEvent() {},
});
