Page({
  data: {
    app: getApp(),
    loading: false,
    keyword: "",
    items: [],
    filteredItems: [],
    footer: ""
  },

  onLoad() {
    this.fetchRestDayUsers();
  },

  fetchRestDayUsers() {
    const app = this.data.app;
    if (!app || !app.authToken) return;
    const outerThis = this;
    outerThis.setData({ loading: true, footer: "加载中..." });
    dd.httpRequest({
      url: app.BASE_URL + "/api/rest-day/users",
      method: "GET",
      dataType: "json",
      headers: { Authorization: "Bearer " + app.authToken },
      success(res) {
        const body = res && res.data;
        if (!body || body.code !== 0 || !body.data) {
          outerThis.setData({ items: [], filteredItems: [], footer: (body && body.message) || "加载失败" });
          return;
        }
        const raw = body.data || {};
        const items = Array.isArray(raw.items) ? raw.items : [];
        // 归一字段，确保展示稳定
        const normalized = items.map(it => ({
          user_id: it.user_id,
          user_name: it.user_name || "",
          avatar: it.avatar || "",
          dept_name: it.dept_name || "",
          day_of_week: it.day_of_week || 0,
          day_name: it.day_name || ""
        }));
        outerThis.setData({
          items: normalized,
          filteredItems: outerThis.applyFilter(normalized, outerThis.data.keyword),
          footer: normalized.length ? "我也是有底线的~ ~ ~" : "暂无数据"
        });
      },
      fail() {
        outerThis.setData({ items: [], filteredItems: [], footer: "加载失败，请重试" });
        dd.showToast({ content: "加载失败" });
      },
      complete() {
        outerThis.setData({ loading: false });
      }
    });
  },

  applyFilter(list, keyword) {
    const kw = (keyword || "").trim().toLowerCase();
    if (!kw) return list || [];
    return (list || []).filter(it => {
      const name = String(it.user_name || "").toLowerCase();
      const dept = String(it.dept_name || "").toLowerCase();
      const id = String(it.user_id != null ? it.user_id : "");
      const day = String(it.day_name || "").toLowerCase();
      return name.includes(kw) || dept.includes(kw) || id.includes(kw) || day.includes(kw);
    });
  },

  onKeywordChange(e) {
    const val = e && e.detail && e.detail.value != null ? e.detail.value : "";
    this.setData({
      keyword: val,
      filteredItems: this.applyFilter(this.data.items, val)
    });
  },

  onKeywordConfirm(e) {
    const val = e && e.detail && e.detail.value != null ? e.detail.value : this.data.keyword;
    this.setData({
      keyword: val,
      filteredItems: this.applyFilter(this.data.items, val)
    });
  },

  onKeywordClear() {
    this.setData({
      keyword: "",
      filteredItems: this.data.items
    });
  }
});

