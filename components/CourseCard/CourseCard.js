Component({
  mixins: [],
  data: {},
  props: {
    data: {
    //   id:'2321',
    //   title: "线性代数与概率论A",
    //   teacher:"张老师",
    //   locate:"2#2201",
    //   week:"1-18",
    //   weekFrequency:"单周",
    //   desc:"描述信息,描述信息,描述信息,描述信息,描述信息,描述信描述信息",
    },
    onGetCourseId:(id)=>{console.log("id:"+id)},
  },
  didMount() {},
  didUpdate() {},
  didUnmount() {},
  methods: {
    clickEvent(ev) {
      this.props.onGetCourseId(this.props.data.id);
    }
  }
});

