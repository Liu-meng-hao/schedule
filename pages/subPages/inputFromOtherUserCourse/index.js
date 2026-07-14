Page({
    data: {
        app: getApp(),
        selectedFilePath: "",
        selectedFileName: "",
        isUploading: false,
        isCopyingFromUser: false,
        copyFromUserId: "",
        copyFromUserName: "",
        fileOnlyMode: false,
        isPc: true
    },
    onLoad(query) {
        let fileOnly = false;
        let copyUserId = "";
        let copyUserName = "";
        if (query) {
            fileOnly = query.mode === "fileOnly";
            copyUserId = query.userId || "";
            copyUserName = query.userName ? decodeURIComponent(query.userName) : "";
            if (fileOnly) {
                dd.setNavigationBar({ title: "导入课表文件" });
            }
        }
        let isPc = true;
        try {
            if (typeof dd.getSystemInfoSync === "function") {
                var info = dd.getSystemInfoSync();
                var plat = (info && info.platform) ? String(info.platform) : "";
                isPc = (plat === "Mac" || plat === "Windows" || plat === "mac" || plat === "windows");
            }
        } catch (e) {
            isPc = true;
        }
        this.setData({
            fileOnlyMode: fileOnly,
            copyFromUserId: copyUserId,
            copyFromUserName: copyUserName,
            isPc: isPc
        });
    },
    onChooseFileEvent() {
        if (!this.data.isPc) {
            dd.showToast({ content: "该功能仅支持PC端" });
            return;
        }
        let outerThis = this;
        // 钉钉小程序无 dd.chooseFile，使用 dd.chooseMessageFile（从会话/本地选文件）或 dd.chooseImage 兜底
        var chooseApi = typeof dd.chooseMessageFile === "function" ? dd.chooseMessageFile : (typeof dd.chooseFile === "function" ? dd.chooseFile : null);
        if (!chooseApi) {
            dd.showToast({ content: "当前版本不支持选择文件，请使用「导入他人课表」或升级钉钉" });
            return;
        }
        var option = { count: 1 };
        if (chooseApi === dd.chooseMessageFile) {
            option.type = "file";
            option.extension = ["xls", "xlsx"];
        }
        option.success = function (res) {
            let file = (res.tempFiles && res.tempFiles[0]) || (res.files && res.files[0]) || (res.fileList && res.fileList[0]) || {};
            let filePath = file.path || file.tempFilePath || file.apFilePath
                || (res.tempFilePaths && res.tempFilePaths[0])
                || (res.apFilePaths && res.apFilePaths[0])
                || (res.filePaths && res.filePaths[0])
                || "";
            if (!filePath) {
                dd.showToast({ content: "未选择文件" });
                return;
            }
            let fileName = outerThis.getFileName(filePath, file.name || file.fileName);
            outerThis.setData({
                selectedFilePath: filePath,
                selectedFileName: fileName
            });
        };
        option.fail = function () {
            dd.showToast({ content: "选择文件失败" });
        };
        chooseApi(option);
    },

    // 导入他人课表：POST /api/schedules/copy_from_user，Body: { source_user_id: number }
    onCopyFromUserEvent() {
        let outerThis = this;
        if (outerThis.data.isCopyingFromUser) {
            return;
        }
        let userId = outerThis.data.copyFromUserId;
        if (userId == null || userId === "") {
            dd.showToast({ content: "请先选择要导入的用户" });
            return;
        }
        let sourceUserId = parseInt(userId, 10);
        if (!Number.isFinite(sourceUserId)) {
            dd.showToast({ content: "用户信息有误" });
            return;
        }
        outerThis.setData({ isCopyingFromUser: true });
        dd.showLoading({ content: "导入中..." });
        var copyReq = dd.httpRequest({
            url: outerThis.data.app.BASE_URL + "/api/schedules/copy_from_user",
            method: "POST",
            dataType: "json",
            data: JSON.stringify({ source_user_id: sourceUserId }),
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (outerThis.data.app.authToken || "")
            },
            success: res => {
                dd.hideLoading();
                outerThis.setData({ isCopyingFromUser: false });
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
            fail: err => {
                dd.hideLoading();
                outerThis.setData({ isCopyingFromUser: false });
                var msg = (err && err.errorMessage) ? err.errorMessage : "导入失败";
                dd.showToast({ content: msg });
            },
            complete: () => {
                outerThis.setData({ isCopyingFromUser: false });
            }
        });
        if (copyReq && typeof copyReq.catch === "function") {
            copyReq.catch(function () {});
        }
    },

    onUploadFileEvent() {
        if (!this.data.isPc) {
            dd.showToast({ content: "该功能仅支持PC端" });
            return;
        }
        let outerThis = this;
        let filePath = outerThis.data.selectedFilePath;
        if (!filePath) {
            dd.showToast({ content: "请先选择文件" });
            return;
        }
        // 使用钉钉返回的原始路径上传（勿 strip file://，否则客户端可能无法读取文件导致后端收不到 file）
        let fileName = outerThis.data.selectedFileName || "course.xls";
        if (!fileName || !/\.(xls|xlsx)$/i.test(fileName)) {
            fileName = (fileName && fileName.trim()) ? fileName : "course.xls";
            if (!/\.(xls|xlsx)$/i.test(fileName)) {
                fileName = "course.xls";
            }
        }
        outerThis.setData({ isUploading: true });
        // 后端要求：Content-Type 为 multipart/form-data（由 dd.uploadFile 自动设置，切勿在 headers 里加 Content-Type）；
        // 文件字段名必须为 "file"（小写、大小写敏感）。
        dd.uploadFile({
            url: outerThis.data.app.BASE_URL + "/api/schedules/import",
            filePath: filePath,
            name: "file",
            fileName: fileName,
            formData: {},
            headers: {
                Authorization: "Bearer " + (outerThis.data.app.authToken || "")
            },
            success: res => {
                let payload = outerThis.parseUploadResponse(res);
                if (outerThis.isApiSuccess(res, payload)) {
                    dd.showToast({ content: "导入成功" });
                    outerThis.setData({
                        selectedFilePath: "",
                        selectedFileName: ""
                    });
                } else {
                    dd.showToast({ content: (payload && payload.message) || "导入失败" });
                }
            },
            fail: () => {
                dd.showToast({ content: "导入失败" });
            },
            complete: () => {
                outerThis.setData({ isUploading: false });
            }
        });
    },

    getFileName(path, name) {
        if (name) {
            return name;
        }
        if (!path) {
            return "";
        }
        let parts = path.split(/[\\/]/);
        return parts[parts.length - 1] || "";
    },

    parseUploadResponse(res) {
        if (!res) {
            return null;
        }
        if (res.data && typeof res.data === "object") {
            return res.data;
        }
        if (typeof res.data === "string") {
            try {
                return JSON.parse(res.data);
            } catch (err) {
                return null;
            }
        }
        return null;
    },

    isApiSuccess(res, payload) {
        if (payload && (payload.code === 0 || payload.code === 200)) {
            return true;
        }
        if (res && res.status === 200) {
            return true;
        }
        return false;
    }
});
