Component({
  mixins: [],
  data: {},
  props: {
    title:"Buttom标题",
    tips:"点击",
    onClickedEvent:(ev)=>{console.log("Item button clicked")},
    
  },
  didMount() {},
  didUpdate() {},
  didUnmount() {},
  methods: {
    clickedEvent(event){
        this.props.onClickedEvent(event);
    }
  },
});
