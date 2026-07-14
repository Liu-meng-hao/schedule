Component({
    data: {
        nowValue:null
    },
    props: {
        previousTitle: "上一个",
        nowTitle: "当前周",
        nextTitle: "下一个",
        now: 12,
        max:20,
        min:0,
        onPreviousEvent:(val)=>{},
        onNextEvent:(val)=>{},
        onNowEvent:(val)=>{}
    },
    didMount() {
        this.setData({
            nowValue:parseInt(this.props.now)
        });
    },
    didUpdate() { },
    didUnmount() { },
    methods: {
        onPrevious() {
            if(this.data.nowValue-1>=this.props.min){
                this.setData({
                    nowValue:this.data.nowValue-1
                });
                this.props.onPreviousEvent(this.data.nowValue);
            }
        },
        onNext() {
            if(this.data.nowValue+1<=this.props.max){
                this.setData({
                    nowValue:this.data.nowValue+1
                });
                this.props.onNextEvent(this.data.nowValue);
            }
        },
        onNow() {
            this.setData({
                nowValue:parseInt(this.props.now)
            });
            this.props.onNowEvent(this.data.nowValue);
        }
    },
});
