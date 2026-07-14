Page({
    data: {
        app: getApp(),
        currentWeek: 1,
        weekOptions: [],
        selectedWeekNum: null,
        weekOffset: 0,
        list: [],
        loading: false,
        error: "",
        weekPopupVisible: false,
        deptSelectedIds: [],
        deptSelectedNames: [],
        deptItems: [],
        deptSelectOpen: false
    },

    onLoad(query) {
        dd.setNavigationBar({ title: "周考勤总结" });
        if (query && query.deptIds) {
            const ids = (query.deptIds || "").split(",").map(s => s.trim()).filter(Boolean);
            const names = (query.deptNames || "").split(",").map(s => decodeURIComponent(s).trim()).filter(Boolean);
            this.setData({ deptSelectedIds: ids, deptSelectedNames: names });
        }
        this.syncCurrentWeek();
        this.buildWeekOptions();
        this.loadDeptOptions();
        this.fetchList();
    },

    onShow() {
        this.syncCurrentWeek();
    },

    loadDeptOptions() {
        const outerThis = this;
        let list = (this.data.app.systemConfig && this.data.app.systemConfig.departmentList) || [];
        if (!list.length) {
            try {
                const cached = dd.getStorageSync("attendanceDepartmentListCache");
                if (Array.isArray(cached) && cached.length) list = cached;
            } catch (e) {}
        }
        const applyList = (rawList) => {
            const visibleList = (rawList || []).filter(item => item.attendanceVisible !== false);
            const items = [];
            visibleList.forEach(item => {
                const id = item.did != null ? item.did : (item.id != null ? item.id : item.dept_id);
                const name = item.dname || item.name || item.dept_name || item.d_name;
                if (id != null && name) items.push({ id: String(id), name: name });
            });
            const selectedIds = (outerThis.data.deptSelectedIds || []).filter(id => items.some(it => it.id === String(id)));
            const selectedNames = items.filter(it => selectedIds.indexOf(it.id) !== -1).map(it => it.name);
            outerThis.setData({ deptItems: items, deptSelectedIds: selectedIds, deptSelectedNames: selectedNames });
        };
        applyList(list);
        if (!list.length) {
            dd.httpRequest({
                url: this.data.app.BASE_URL + "/api/departments",
                method: "GET",
                dataType: "text",
                headers: { Authorization: "Bearer " + (this.data.app.authToken || "") },
                success(res) {
                    let data = res && res.data;
                    if (typeof data === "string") {
                        try { data = JSON.parse(data); } catch (e) { return; }
                    }
                    if (!data || data.code !== 0 || !data.data) return;
                    const raw = data.data;
                    const arr = Array.isArray(raw) ? raw : (raw && raw.items) || [];
                    const mapped = arr.map(item => ({
                        did: item.dept_id != null ? item.dept_id : item.id,
                        dname: item.name || item.dept_name || item.d_name,
                        attendanceVisible: item.status == null ? true : item.status !== 0
                    })).filter(x => x.did != null && x.dname);
                    applyList(mapped);
                }
            });
        }
    },

    openDeptModal() {
        this.setData({ deptSelectOpen: true });
    },

    closeDeptModal() {
        this.setData({ deptSelectOpen: false });
    },

    onDeptCheckboxChange(e) {
        const selectedIds = (e.detail && e.detail.value) ? e.detail.value.map(String) : [];
        const selectedNames = this.data.deptItems
            .filter(item => selectedIds.indexOf(String(item.id)) !== -1)
            .map(item => item.name);
        this.setData({ deptSelectedIds: selectedIds, deptSelectedNames: selectedNames });
        this.fetchList();
    },

    syncCurrentWeek() {
        const app = this.data.app;
        const nowWeek = (app.systemConfig && app.systemConfig.nowWeek) != null
            ? parseInt(app.systemConfig.nowWeek, 10) : 1;
        const validWeek = Number.isFinite(nowWeek) && nowWeek >= 1 ? nowWeek : 1;
        if (this.data.currentWeek !== validWeek) {
            this.setData({ currentWeek: validWeek });
        }
    },

    // 周偏移量 = 当前周 - 要查询的周数（0=当前周，1=上一周，2=上上一周，与接口 week_offset 一致）
    buildWeekOptions() {
        const currentWeek = this.data.currentWeek || 1;
        const options = [];
        for (let i = 1; i <= currentWeek; i++) {
            options.push({ label: "第" + i + "周", weekNum: i });
        }
        const prevSelected = this.data.selectedWeekNum;
        const validSelected = (prevSelected >= 1 && prevSelected <= currentWeek)
            ? prevSelected : currentWeek;
        const weekOffset = currentWeek - validSelected;
        this.setData({
            weekOptions: options,
            selectedWeekNum: validSelected,
            weekOffset: weekOffset
        });
    },

    openWeekPopup() {
        this.setData({ weekPopupVisible: true });
    },

    closeWeekPopup() {
        this.setData({ weekPopupVisible: false });
    },

    preventMove() {},

    onWeekSelect(e) {
        const weekNum = e.currentTarget.dataset.weekNum;
        if (weekNum == null) return;
        const num = parseInt(weekNum, 10);
        const currentWeek = this.data.currentWeek || 1;
        const weekOffset = currentWeek - num; // 当前周 - 要查询的周数
        this.setData({
            selectedWeekNum: num,
            weekOffset: weekOffset,
            weekPopupVisible: false
        });
        this.fetchList();
    },

    fetchList() {
        const app = this.data.app;
        this.setData({ list: [], loading: true, error: "" });
        const weekOffset = this.data.weekOffset; // 当前周 - 要查询的周数
        const deptIds = (this.data.deptSelectedIds || []).filter(Boolean).map(String);
        const data = { week_offset: weekOffset };
        if (deptIds.length) data.dept_ids = deptIds.join(",");
        dd.httpRequest({
            url: app.BASE_URL + "/api/attendance/record/ranking/weekly",
            method: "GET",
            data: data,
            dataType: "json",
            headers: { Authorization: "Bearer " + (app.authToken || "") },
            success: (res) => {
                this.setData({ loading: false });
                const payload = res && res.data;
                if (!payload || payload.code !== 0 || !payload.data) {
                    this.setData({
                        error: (payload && payload.message) || "获取周考勤总结失败"
                    });
                    return;
                }
                const raw = Array.isArray(payload.data.items) ? payload.data.items : [];
                const sorted = raw.slice().sort((a, b) => (b.late_count || 0) - (a.late_count || 0));
                this.setData({ list: sorted, error: "" });
            },
            fail: () => {
                this.setData({ loading: false, error: "请求失败" });
            }
        });
    }
});
