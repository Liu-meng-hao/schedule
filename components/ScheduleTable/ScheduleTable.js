Component({
    mixins: [],
    data: {
        app: getApp(),
    },
    props: {
        onGetClickedData: (data) => { },// 传递周几第几节值，stats 模式下会带上 sectionIndex、dayIndex
        mode: "course", // "course" | "stats"（人数+百分比）
        statsLabel: "", // stats 模式下可选标签
        month: "7",
        lessonTimes: [
            { startTime: "8:00", endTime: "10:00" },
            { startTime: "10:10", endTime: "12:00" },
            { startTime: "14:30", endTime: "16:20" },
            { startTime: "16:40", endTime: "18:10" },
            { startTime: "19:30", endTime: "21:30" }
        ],
        days: [
            "20",
            "21",
            "22",
            "23",
            "24",
            "25",
            "26",
        ],
        weeks: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
        nowWeek: -1,
        mainValues: [
            // [
            //     { top: "概率论", mid: 11, bottom: "b21", percent: 0, isHavaLesson: false },
            //     { top: 12, mid: 48, bottom: 25, percent: 3, isHavaLesson: false },
            //     { mid: 78, percent: 3, isHavaLesson: false },
            //     { mid: 48, percent: 0 },
            //     { top: "renr", mid: 12, bottom: "down", percent: 1, isHavaLesson: false },
            //     { mid: 67, percent: 1, isHavaLesson: false },
            //     { mid: 67, percent: 1, isHavaLesson: false },
            // ],
            // [
            //     { top: "备注", mid: 11, bottom: "下", percent: 0, isHavaLesson: false },
            //     { top: 11, mid: 18, bottom: 25, percent: 0, isHavaLesson: false },
            //     { mid: 64, percent: 0, isHavaLesson: false },
            //     { mid: 67, percent: 1, isHavaLesson: false },
            //     { top: "renr", mid: 12, bottom: "down", percent: 0, isHavaLesson: false },
            //     { top: "sd是", mid: 56, bottom: "公共", percent: 0, isHavaLesson: false },
            //     { top: "sd是", mid: 56, bottom: "公共", percent: 0, isHavaLesson: false },
            // ],
            // [
            //     { top: "lala", mid: 11, bottom: "测试", percent: 1, isHavaLesson: false },
            //     { top: 11, mid: 15, bottom: "55a", percent: 1, isHavaLesson: false },
            //     { mid: 78, bottom: "2人", percent: 1, isHavaLesson: false },
            //     { top: "11r", mid: 1, percent: 1, isHavaLesson: false },
            //     { top: "renr", mid: 65, bottom: "down", percent: 0, isHavaLesson: false },
            //     { top: "renr", mid: 65, bottom: "down", percent: 0, isHavaLesson: false },
            //     { top: "renr", mid: 12, bottom: "down", percent: 1, isHavaLesson: false }
            // ],
            // [
            //     { top: "www", mid: 11, bottom: "ccc", percent: 0, isHavaLesson: false },
            //     { top: 2, mid: 15, bottom: 48, percent: 1, isHavaLesson: false },
            //     { top: 2, mid: 15, bottom: 48, percent: 1, isHavaLesson: false },
            //     { mid: 64, bottom: "ccc", percent: 0, isHavaLesson: false },
            //     { top: "11r", mid: 88, percent: 1, isHavaLesson: false },
            //     { top: "sd是", mid: 56, bottom: "公共", percent: 20.57857, isHavaLesson: false },
            //     { mid: 78, bottom: "2人", percent: 1, isHavaLesson: false }
            // ],
            // [
            //     { top: "15", mid: 11, bottom: "ccc", percent: 1, isHavaLesson: false },
            //     { top: 15, mid: 51, bottom: 45, percent: 1, isHavaLesson: false },
            //     { mid: 15, bottom: "ccc", percent: 1, isHavaLesson: false },
            //     { mid: 15, bottom: "ccc", percent: 1, isHavaLesson: false },
            //     { top: "11r", mid: 15, percent: 0, isHavaLesson: false },
            //     { top: "sd是", mid: 84, bottom: "公共", percent: 50, isHavaLesson: false },
            //     { top: "renr", mid: 65, bottom: "down", percent: 50.555, isHavaLesson: false }
            // ]
        ],

    },
    didMount() {

    },
    didUpdate() {

    },
    didUnmount() { },
    methods: {
        cellClickEvent(ev) {
            const { week, lesson } = ev.currentTarget.dataset;
            // 从 mainValues 中获取对应格子的数据
            const rowIndex = lesson - 1;
            const colIndex = week - 1;
            const cellData = this.props.mainValues[rowIndex] && this.props.mainValues[rowIndex][colIndex];
            
    if (cellData) {
                const payload = { ...cellData, sectionIndex: rowIndex, dayIndex: colIndex };
                this.props.onGetClickedData(payload);
            }
        }
    }
});
