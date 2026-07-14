Component({
  mixins: [],
  data: {},
  props: {
    names:['未按时考勤','请假','正常考勤'],
    values:[5,2,42],
    onClicked:(index)=>{}
  },
  didMount() {},
  didUpdate() {},
  didUnmount() {},
  methods: {
      onClickedEvent(e){
        this.props.onClicked(e.currentTarget.dataset.index);
      }
  },
});
