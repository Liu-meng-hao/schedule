Component({
    mixins: [],
    data: {
        index: 0,
    },
    props: {
        title: "选择显示周数",
        value: 0,
        array: ["第1周", "第2周", "第3周", "第4周", "第5周", "第6周", "第7周"],
        onGetIndex: (index) => {
            // console.log("my-picker组件内 index:" + index) 
        },
    },
    didMount() {
    },
    didUpdate() {
        this.setData({
            index: this.props.value
        });
    },
    didUnmount() { },
    methods: {
        bindPickerChange(ev) {
            // console.log("MyPicker组件  methods中  index:" + ev.detail.value);
            this.setData({
                index: ev.detail.value
            });
            this.props.onGetIndex(ev.detail.value);
        }
    }
});
