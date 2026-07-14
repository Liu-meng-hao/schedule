Page({
    data: {
        app: getApp(),
        weekPickerIndex: 0,// 周选择器索引
        picker_array: [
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
        lessonTimes: [],
        month: 1,
        days: ["1", "2", "3", "4", "5", "6", "7"],
        // 当前展示周的 7 天完整日期（YYYY-MM-DD），用于 /api/attendance/slots/status 的 date 参数
        weekDatesISO: [],
        whichWeek: -1,
        // 三个表格数据
        myScheduleTableData: [
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ]
        ],

        haveLessonTableData: [
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ]
        ],
        noneLessonTableData: [
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ],
            [
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 },
                { top: "", mid: "", bottom: "", percent: 0 }
            ]
        ],
        // 筛选结果数据
        filterData: {
            dept_checkbox: [],
            group_checkbox: [],
            sex_checkbox: [],
            location_checkbox: [],
            week_checkbox: [],
        },
        authRetryCount: 0,
        baseWeek: null,
        // 我的课表=0, 无课情况=1, 有课情况=2
        scheduleTabIndex: 0,
        // 部门筛选（无课/有课用）
        deptSelectOpen: false,
        deptItems: [],
        deptSelectedIds: [],
        deptSelectedNames: [],
        availabilityGridLoading: false,
        // 无课/有课网格缓存：避免同一条件反复请求
        availabilityGridWeek: null,
        availabilityGridDeptKey: "",
    },

    onLoad(option) {
        let outerThis = this;
        let weekValue = [7, 1, 2, 3, 4, 5, 6];
        this.setData({
            whichWeek: weekValue[new Date().getDay()]
        });

        // 读取filterData缓存
        this.getFilterDataStorage((filterData) => {
            outerThis.setData({
                filterData: filterData
            });
        });

        // 获取上下课时间（仅使用新接口缓存或默认配置）
        let scheduleInfo = this.data.app.scheduleInfo;
        if (scheduleInfo && Array.isArray(scheduleInfo.periods) && scheduleInfo.periods.length) {
            outerThis.setData({
                lessonTimes: scheduleInfo.periods.map(item => ({
                    startTime: item.start || item.start_time || item.startTime,
                    endTime: item.end || item.end_time || item.endTime
                }))
            });
        } else {
            outerThis.setData({
                lessonTimes: outerThis.data.app.systemConfig.lessonTimes || []
            });
        }

        // 页面初始化：使用学期起始日计算当前周
        outerThis.data.app.getNowWeekRequest((week) => {
            const hasSemesterStart = !!(outerThis.data.app.currentSemester
                && outerThis.data.app.currentSemester.start_date);
            const normalizedWeek = Number.isFinite(week) && week > 0 ? week : 1;
            if (!hasSemesterStart) {
                dd.showToast({
                    content: "未配置学期起始日，默认显示第1周"
                });
            }
            outerThis.setData({
                weekPickerIndex: normalizedWeek - 1
            });
            outerThis.refreshWeekData(normalizedWeek);
            outerThis.setWeekDates(normalizedWeek);
        });
    },

    onReady() { },

    onShow() {
        let outerThis = this;
        this.syncDeptOptions();
        //页面显示再次读取缓存
        this.getFilterDataStorage((data) => {
            let weekIndex = parseInt(data.week_checkbox);
            let shouldUpdateFilter = JSON.stringify(data) !== JSON.stringify(outerThis.data.filterData);
            if (shouldUpdateFilter) {
                outerThis.setData({
                    filterData: data,
                    weekPickerIndex: Number.isFinite(weekIndex) ? weekIndex : outerThis.data.weekPickerIndex
                });
            }
            if (Number.isFinite(weekIndex)) {
                outerThis.refreshWeekData(weekIndex + 1);
            } else {
                outerThis.refreshWeekData();
            }
        });
        if (outerThis.data.scheduleTabIndex === 1 || outerThis.data.scheduleTabIndex === 2) {
            outerThis.fetchAvailabilityGrid({ force: false });
        }
    },

    // 课表页顶部搜索：跳转到独立搜索页
    onScheduleSearchTap() {
        let week = (this.data.weekPickerIndex != null ? parseInt(this.data.weekPickerIndex, 10) + 1 : 1);
        if (this.data.app.systemConfig && this.data.app.systemConfig.nowWeek) {
            week = this.data.app.systemConfig.nowWeek;
        }
        dd.navigateTo({
            url: "/pages/subPages/search/search?from=schedule&week=" + week
        });
    },

    // 周选择器点击事件
    getWeekPickerIndex(index) {
        var outerThis = this;
        this.setData({
            weekPickerIndex: parseInt(index)
        });
        this.refreshWeekData(parseInt(index) + 1);
        if (outerThis.data.scheduleTabIndex === 1 || outerThis.data.scheduleTabIndex === 2) {
            outerThis.fetchAvailabilityGrid({ force: true });
        }
    },

    // Tab 切换
    onScheduleTabTap(e) {
        const tab = parseInt(e.currentTarget.dataset.tab, 10);
        if (tab === this.data.scheduleTabIndex) return;
        this.setData({ scheduleTabIndex: tab });
        if (tab === 1 || tab === 2) {
            this.fetchAvailabilityGrid({ force: false });
        }
    },

    // 部门筛选弹框
    openDeptSelectModal() {
        this.syncDeptOptions();
        this.setData({ deptSelectOpen: true });
        if (this.data.deptItems.length === 0) {
            this.fetchDeptOptionsFromApi();
        }
    },
    closeDeptSelectModal() {
        this.setData({ deptSelectOpen: false });
        try {
            // 课表页部门筛选：独立记忆（不与考勤页互相影响）
            dd.setStorageSync("scheduleDeptSelectedIds", (this.data.deptSelectedIds || []).map(String));
        } catch (err) { }
        if (this.data.scheduleTabIndex === 1 || this.data.scheduleTabIndex === 2) {
            // 部门变化需要强制刷新网格
            this.fetchAvailabilityGrid({ force: true });
        }
    },
    onDeptCheckboxChange(e) {
        const val = e.detail && e.detail.value;
        const ids = Array.isArray(val) ? val : [];
        const names = (this.data.deptItems || [])
            .filter(item => ids.indexOf(item.id) !== -1)
            .map(item => item.name);
        this.setData({
            deptSelectedIds: ids,
            deptSelectedNames: names
        });
    },
    syncDeptOptions() {
        let list = (this.data.app.systemConfig && this.data.app.systemConfig.departmentList) || [];
        if (!list.length) {
            try {
                const cached = dd.getStorageSync("attendanceDepartmentListCache");
                if (Array.isArray(cached) && cached.length) {
                    list = cached;
                }
            } catch (err) { }
        }
        // 若部门数据还没有考勤显隐信息（老数据），主动从 /api/departments 拉取一遍，避免首次进入时显示被隐藏的部门
        const hasVisibilityMeta = (list || []).some(item =>
            item &&
            (
                item.attendanceVisible !== undefined ||
                item.status !== undefined ||
                item.attendance_status !== undefined ||
                item.attendance_enabled !== undefined ||
                item.enable_attendance !== undefined
            )
        );
        if (!hasVisibilityMeta) {
            if (!this._scheduleDeptLoading) {
                this._scheduleDeptLoading = true;
                this.fetchDeptOptionsFromApi();
            }
            return;
        }
        // 与考勤页一致：仅展示“考勤显示开启”的部门（attendanceVisible !== false）
        const visibleList = (list || []).filter(item => item && item.attendanceVisible !== false);
        const items = [];
        (visibleList || []).forEach(item => {
            const id = item.did != null ? item.did : (item.id != null ? item.id : item.dept_id);
            const name = item.dname || item.name || item.dept_name || item.d_name;
            if (id != null && name) {
                items.push({ id: String(id), name: name });
            }
        });
        let selectedIds = (this.data.deptSelectedIds || []).filter(id => items.some(item => item.id === String(id)));
        try {
            const saved = dd.getStorageSync("scheduleDeptSelectedIds");
            const savedIds = Array.isArray(saved) ? saved.map(String).filter(Boolean) : [];
            const valid = savedIds.filter(id => items.some(item => item.id === id));
            if (valid.length > 0) selectedIds = valid;
        } catch (err) { }
        const selectedNames = items.filter(item => selectedIds.indexOf(item.id) !== -1).map(item => item.name);
        this.setData({
            deptItems: items,
            deptSelectedIds: selectedIds,
            deptSelectedNames: selectedNames
        });
    },
    fetchDeptOptionsFromApi() {
        const outerThis = this;
        const url = this.data.app.BASE_URL + "/api/departments";
        dd.httpRequest({
            url: url,
            method: "GET",
            dataType: "text",
            headers: { Authorization: "Bearer " + (this.data.app.authToken || "") },
            success: res => {
                try {
                    const status = res && (res.status !== undefined ? res.status : res.statusCode);
                    if (status === 404 || (status != null && (status < 200 || status >= 300))) {
                        outerThis.setData({ deptSelectOpen: true });
                        return;
                    }
                    let data = res && res.data;
                    if (typeof data === "string") {
                        try { data = JSON.parse(data); } catch (e) { outerThis.setData({ deptSelectOpen: true }); return; }
                    }
                    if (data && data.code === 0 && data.data) {
                        const raw = data.data;
                        const arr = Array.isArray(raw) ? raw : (raw.items || []);
                        const mapped = arr.map(item => {
                            const did = item.dept_id != null ? item.dept_id : item.id;
                            const name = item.name || item.dept_name || "";
                            const statusVal = item.status != null
                                ? item.status
                                : (item.attendance_status != null
                                    ? item.attendance_status
                                    : (item.attendance_enabled != null
                                        ? item.attendance_enabled
                                        : (item.enable_attendance != null ? item.enable_attendance : 1)));
                            const statusStr = String(statusVal).toLowerCase();
                            const visible = statusVal === 1 || statusVal === true || statusStr === "1" || statusStr === "true";
                            return { did: did, dname: name, attendanceVisible: visible };
                        }).filter(item => item.did != null && item.dname);
                        if (mapped.length && outerThis.data.app.systemConfig) {
                            outerThis.data.app.systemConfig.departmentList = mapped;
                            try { dd.setStorageSync("attendanceDepartmentListCache", mapped); } catch (err) { }
                        }
                    }
                    outerThis.syncDeptOptions();
                } catch (err) {
                }
                outerThis._scheduleDeptLoading = false;
            },
            fail: () => {
                outerThis._scheduleDeptLoading = false;
            }
        });
    },

    // 无课/有课网格数据：使用新接口 /api/attendance/slots/status 按格子拉取
    // options: { force?: boolean } - 同一周 + 部门条件下避免重复请求
    fetchAvailabilityGrid(options) {
        const force = options && options.force;
        const outerThis = this;
        const week = (parseInt(outerThis.data.weekPickerIndex, 10) || 0) + 1;
        const deptIds = (outerThis.data.deptSelectedIds || []).filter(Boolean);
        const deptIdsStr = deptIds.length ? deptIds.join(",") : "";
        const cacheKey = deptIdsStr || "ALL";

        // 若已有数据且条件未变，并且不是强制刷新，则直接使用缓存
        if (!force &&
            outerThis.data.availabilityGridWeek === week &&
            outerThis.data.availabilityGridDeptKey === cacheKey &&
            Array.isArray(outerThis.data.noneLessonTableData) &&
            outerThis.data.noneLessonTableData.length) {
            return;
        }

        // 若正在加载相同条件的数据，也不再重复触发
        if (!force &&
            outerThis.data.availabilityGridLoading &&
            outerThis.data.availabilityGridWeek === week &&
            outerThis.data.availabilityGridDeptKey === cacheKey) {
            return;
        }

        // 获取学期最大周数：优先从 currentSemester 获取，默认为16周
        const maxWeek = (outerThis.data.app.currentSemester &&
            outerThis.data.app.currentSemester.total_weeks != null)
            ? parseInt(outerThis.data.app.currentSemester.total_weeks, 10)
            : 16;

        // 如果周数超出学期范围，直接显示空表（无课状态），但不更新缓存
        if (week > maxWeek) {
            const numSections = (outerThis.data.lessonTimes && outerThis.data.lessonTimes.length)
                ? outerThis.data.lessonTimes.length
                : 5;
            const noneTable = outerThis.buildEmptyTable();
            const haveTable = outerThis.buildEmptyTable();

            // 超出范围时，无课表格显示100%（所有人都无课），有课表格显示0
            for (let i = 0; i < numSections; i++) {
                for (let j = 0; j < 7; j++) {
                    if (noneTable[i] && noneTable[i][j]) {
                        noneTable[i][j].top = "-";
                        noneTable[i][j].bottom = "100%";
                        noneTable[i][j].percent = 100;
                    }
                    if (haveTable[i] && haveTable[i][j]) {
                        haveTable[i][j].top = "0";
                        haveTable[i][j].bottom = "0%";
                        haveTable[i][j].percent = 0;
                    }
                }
            }

            // 只更新显示数据，不更新缓存标记，避免影响正常周数
            outerThis.setData({
                noneLessonTableData: noneTable,
                haveLessonTableData: haveTable,
                availabilityGridLoading: false
            });
            return;
        }

        outerThis.setData({ availabilityGridLoading: true });
        const numSections = (outerThis.data.lessonTimes && outerThis.data.lessonTimes.length)
            ? outerThis.data.lessonTimes.length
            : 5;
        const noneTable = outerThis.buildEmptyTable();
        const haveTable = outerThis.buildEmptyTable();

        function setCell(sectionIndex, dayIndex, shouldArriveCount, hasCourseCount) {
            // 根据后端语义：should_arrive_count 表示“无课/考勤名单”，has_course_count 表示“有课名单”
            const none = shouldArriveCount || 0;
            const have = hasCourseCount || 0;
            const totalN = none + have;
            if (totalN <= 0) {
                if (noneTable[sectionIndex] && noneTable[sectionIndex][dayIndex]) {
                    noneTable[sectionIndex][dayIndex].top = "0";
                    noneTable[sectionIndex][dayIndex].bottom = "0%";
                    noneTable[sectionIndex][dayIndex].percent = 0;
                }
                if (haveTable[sectionIndex] && haveTable[sectionIndex][dayIndex]) {
                    haveTable[sectionIndex][dayIndex].top = "0";
                    haveTable[sectionIndex][dayIndex].bottom = "0%";
                    haveTable[sectionIndex][dayIndex].percent = 0;
                }
                return;
            }
            const nonePct = Math.round(none / totalN * 100);
            const havePct = Math.round(have / totalN * 100);
            if (noneTable[sectionIndex] && noneTable[sectionIndex][dayIndex]) {
                noneTable[sectionIndex][dayIndex].top = String(none);
                noneTable[sectionIndex][dayIndex].bottom = (nonePct + "%");
                noneTable[sectionIndex][dayIndex].percent = nonePct;
            }
            if (haveTable[sectionIndex] && haveTable[sectionIndex][dayIndex]) {
                haveTable[sectionIndex][dayIndex].top = String(have);
                haveTable[sectionIndex][dayIndex].bottom = (havePct + "%");
                haveTable[sectionIndex][dayIndex].percent = havePct;
            }
        }

        // 新后端周视图接口：一次性返回整周所有时段的有课/无课人数
        const firstDate = (outerThis.data.weekDatesISO && outerThis.data.weekDatesISO[0])
            ? outerThis.data.weekDatesISO[0]
            : undefined;
        const query = {};
        if (firstDate) query.start_date = firstDate;
        query.week = String(week);
        if (deptIdsStr) query.dept_ids = deptIdsStr;

        dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/attendance/week-slots/summary",
            method: "GET",
            dataType: "json",
            data: query,
            headers: { Authorization: "Bearer " + (outerThis.data.app.authToken || "") },
            success: res => {
                const payload = res && res.data;
                if (!payload || payload.code !== 0 || !payload.data) {
                    // 请求失败时，只关闭loading，不更新缓存标记
                    outerThis.setData({
                        availabilityGridLoading: false
                    });
                    dd.showToast({ content: (payload && payload.message) || "获取周视图数据失败" });
                    return;
                }
                const data = payload.data || {};
                const slots = Array.isArray(data.slots) ? data.slots : [];
                // 按 day_of_week(1-7) 和 section(1-N) 映射到表格
                slots.forEach(slot => {
                    const dayIndex = (slot.day_of_week != null ? slot.day_of_week : slot.dayOfWeek) - 1;
                    const sectionIndex = (slot.section != null ? slot.section : slot.section_index) - 1;
                    if (dayIndex < 0 || dayIndex >= 7) return;
                    if (sectionIndex < 0 || sectionIndex >= numSections) return;
                    const shouldCount = slot.should_arrive_count != null ? slot.should_arrive_count : 0;
                    const hasCourseCount = slot.has_course_count != null ? slot.has_course_count : 0;
                    setCell(sectionIndex, dayIndex, shouldCount, hasCourseCount);
                });
                // 请求成功时，才更新数据和缓存标记
                outerThis.setData({
                    noneLessonTableData: noneTable,
                    haveLessonTableData: haveTable,
                    availabilityGridLoading: false,
                    availabilityGridWeek: week,
                    availabilityGridDeptKey: cacheKey
                });
            },
            fail: () => {
                // 请求失败时，只关闭loading，不更新缓存标记
                outerThis.setData({
                    availabilityGridLoading: false
                });
                dd.showToast({ content: "获取周视图数据失败" });
            }
        });
    },

    // 点击无课/有课格子：跳转人员名单（使用 /api/attendance/slots/status）
    onAvailabilityCellClick(data) {
        if (data.sectionIndex == null || data.dayIndex == null) return;
        const week = (parseInt(this.data.weekPickerIndex, 10) || 0) + 1;
        const dayOfWeek = data.dayIndex + 1;
        const section = data.sectionIndex + 1;
        const defaultTab = this.data.scheduleTabIndex === 1 ? 0 : 1; // 0=无课，1=有课
        const deptIds = (this.data.deptSelectedIds || []).filter(Boolean);
        const date = (this.data.weekDatesISO && this.data.weekDatesISO[data.dayIndex]) ? this.data.weekDatesISO[data.dayIndex] : "";
        dd.navigateTo({
            url: "/pages/subPages/slotsStatusUsers/index?week=" + week
                + "&day_of_week=" + dayOfWeek
                + "&section=" + section
                + "&date=" + encodeURIComponent(date)
                + "&dept_ids=" + encodeURIComponent(deptIds.join(","))
                + "&defaultTab=" + defaultTab
        });
    },

    // 课表单元格点击：跳转课程详情
    getScheduleCellClickData(data) {
        // console.log("getScheduleCellClickData", data);
        if (data && data.id) {
            dd.navigateTo({
                url: "/pages/subPages/courseDetail/index?id=" + data.id
            });
        }
    },

    // 获取周课表数据请求（新接口）
    getMyScheduleData(week, callback) {
        let outerThis = this;
        this.waitForAuthReady(() => {
            dd.showLoading({ content: "加载中..." });
            let requestData = {};
            let normalizedWeek = parseInt(week, 10);
            if (Number.isFinite(normalizedWeek) && normalizedWeek > 0) {
                requestData.week = normalizedWeek;
            }
            dd.httpRequest({
                url: outerThis.data.app.BASE_URL + "/api/schedules/week",
                method: "GET",
                dataType: "json",
                headers: {
                    Authorization: "Bearer " + outerThis.data.app.authToken
                },
                data: requestData,
                success: res => {
                    let tableArr = outerThis.buildEmptyTable();
                    if (res.data && res.data.code === 0 && res.data.data) {
                        let payload = res.data.data;
                        let items = payload.items || payload.data || payload;
                        outerThis.applyScheduleItems(tableArr, items);
                        if (payload.week) {
                            outerThis.setData({
                                weekPickerIndex: parseInt(payload.week) - 1
                            });
                            outerThis.setWeekDates(parseInt(payload.week, 10));
                        }
                        if (callback) {
                            callback(tableArr);
                        }
                    } else {
                        console.log("课表数据请求失败");
                    }
                },
                fail: err => {
                    console.log("schedule [js] 获取我的课表数据失败", week, err)
                },
                complete: () => {
                    dd.hideLoading();
                }
            });
        });
    },

    refreshWeekData(week) {
        let outerThis = this;
        let normalizedWeek = parseInt(week, 10);
        if (!Number.isFinite(normalizedWeek) || normalizedWeek <= 0) {
            normalizedWeek = parseInt(outerThis.data.weekPickerIndex, 10) + 1;
        }
        this.getMyScheduleData(normalizedWeek, tableData => {
            outerThis.setData({
                myScheduleTableData: tableData
            });
        });
    },

    setWeekDates(week) {
        let outerThis = this;
        let normalizedWeek = parseInt(week, 10);
        if (!Number.isFinite(normalizedWeek) || normalizedWeek <= 0) {
            return;
        }
        let app = outerThis.data.app;
        let week1Monday = null;

        // 优先使用学期起始日计算
        if (app.currentSemester && app.currentSemester.start_date) {
            let start = new Date(app.currentSemester.start_date);
            if (!isNaN(start.getTime())) {
                let day = start.getDay();
                let diffToMonday = day === 0 ? -6 : 1 - day;
                week1Monday = new Date(start);
                week1Monday.setDate(start.getDate() + diffToMonday);
                week1Monday.setHours(0, 0, 0, 0);
            }
        }

        // 如果没有学期起始日，降级使用当前日期
        if (!week1Monday) {
            let today = new Date();
            let day = today.getDay();
            let diffToMonday = day === 0 ? -6 : 1 - day;
            week1Monday = new Date(today);
            week1Monday.setDate(today.getDate() + diffToMonday);
            week1Monday.setHours(0, 0, 0, 0);
            // 降级模式下，假设当前周是第1周
            normalizedWeek = normalizedWeek;
        }

        // 计算目标周的周一
        let targetMonday = new Date(week1Monday);
        targetMonday.setDate(week1Monday.getDate() + (normalizedWeek - 1) * 7);

        let days = [];
        let weekDatesISO = [];
        for (let i = 0; i < 7; i++) {
            let dateItem = new Date(targetMonday);
            dateItem.setDate(targetMonday.getDate() + i);
            days.push(String(dateItem.getDate()));
            const y = dateItem.getFullYear();
            const m = String(dateItem.getMonth() + 1).padStart(2, "0");
            const d = String(dateItem.getDate()).padStart(2, "0");
            weekDatesISO.push(`${y}-${m}-${d}`);
        }
        outerThis.setData({
            month: targetMonday.getMonth() + 1,
            days: days,
            weekDatesISO: weekDatesISO
        });
    },

    waitForAuthReady(callback) {
        let app = this.data.app;
        if (app.authFailed) {
            dd.showToast({ content: app.authFailMessage || "登录失败" });
            return;
        }
        if (app.authToken && app.tokenExpiresAt > Date.now()) {
            if (callback) {
                callback();
            }
            return;
        }
        let retries = this.data.authRetryCount || 0;
        if (retries >= 10) {
            dd.showToast({ content: "登录信息未就绪，请稍后重试" });
            return;
        }
        this.setData({ authRetryCount: retries + 1 });
        setTimeout(() => {
            this.waitForAuthReady(callback);
        }, 300);
    },

    buildEmptyTable() {
        let rows = Array.isArray(this.data.lessonTimes) && this.data.lessonTimes.length
            ? this.data.lessonTimes.length
            : 5;
        let table = [];
        for (let i = 0; i < rows; i++) {
            let row = [];
            for (let j = 0; j < 7; j++) {
                row.push({ top: "", mid: "", bottom: "", percent: 0 });
            }
            table.push(row);
        }
        return table;
    },

    applyScheduleItems(tableArr, items) {
        if (!Array.isArray(items)) {
            return;
        }
        items.forEach(item => {
            let dayOfWeek = item.day_of_week;
            let section = item.section;
            if (!dayOfWeek || !section) {
                return;
            }
            let rowIndex = parseInt(section, 10) - 1;
            let colIndex = parseInt(dayOfWeek, 10) - 1;
            if (!tableArr[rowIndex] || !tableArr[rowIndex][colIndex]) {
                return;
            }
            tableArr[rowIndex][colIndex].top = item.course_name || "";
            tableArr[rowIndex][colIndex].mid = item.teacher || "";
            tableArr[rowIndex][colIndex].bottom = item.location || "";
            tableArr[rowIndex][colIndex].id = item.id || ""; // 存储 ID 用于详情跳转
        });
    },



    // 同步筛选缓存
    getFilterDataStorage(callback) {
        let outerThis = this;
        dd.getStorage({
            key: "filterData",
            success: res => {
                // console.log("课表页面 读取缓存 数据==>：", res.data);
                // let newFilterData = res.data;
                if (callback) {
                    if (res.data != null && res.data !== "null") {
                        callback(res.data);
                    } else {
                        callback(outerThis.data.filterData);
                    }
                }
            },
            fail: res => {
                console.log("在课表页面schedule读取缓存失败");
                if (callback) {
                    callback(outerThis.data.filterData);
                }
            }
        })
    },
});
