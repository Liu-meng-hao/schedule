Component({
  mixins: [],
  data: {},
  props: {
    title:"Input标题",
    type:"text",
    placeholder:"placeholder",
    value:"",
    name:"",
    maxlength:140,
    password:false,
    disabled:false,
    onInputEvent:(event)=>{}
  },
  didMount() {},
  didUpdate() {},
  didUnmount() {},
  methods: {
    onInput(event){
        this.props.onInputEvent(event);
    }
  },
});
