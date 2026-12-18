import { defineComponent, h, ref } from 'vue';
import { Input } from './input.js';
import { Button } from './button.js';
import { installable } from './shared.js';
export interface LoginValues {
  username: string;
  password: string;
}
export const Login = installable(
  defineComponent({
    name: 'AuLogin',
    props: {
      title: { type: String, default: '欢迎回来' },
      description: { type: String, default: '登录以继续使用工作空间' },
      loading: Boolean,
      error: { type: String, default: undefined },
    },
    emits: { submit: (_value: LoginValues) => true },
    setup(props, { emit, slots }) {
      const username = ref('');
      const password = ref('');
      const attempted = ref(false);
      const submit = (event: Event) => {
        event.preventDefault();
        attempted.value = true;
        if (username.value.trim() && password.value && !props.loading)
          emit('submit', { username: username.value.trim(), password: password.value });
      };
      return () =>
        h('form', { class: 'au-login', onSubmit: submit }, [
          h('h2', {}, props.title),
          h('p', {}, props.description),
          h(Input, {
            modelValue: username.value,
            'onUpdate:modelValue': (value: string) => {
              username.value = value;
            },
            label: '用户名',
            autocomplete: 'username',
            error: attempted.value && !username.value.trim() ? '请输入用户名' : undefined,
          }),
          h(Input, {
            modelValue: password.value,
            'onUpdate:modelValue': (value: string) => {
              password.value = value;
            },
            label: '密码',
            type: 'password',
            autocomplete: 'current-password',
            error: attempted.value && !password.value ? '请输入密码' : undefined,
          }),
          slots.verification?.(),
          props.error ? h('p', { class: 'au-field__error', role: 'alert' }, props.error) : null,
          h(Button, { type: 'primary', htmlType: 'submit', loading: props.loading }, () => '登录'),
          slots.footer?.(),
        ]);
    },
  }),
  'AuLogin',
);
