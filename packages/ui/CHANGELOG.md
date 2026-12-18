# @aurorz/ui

## 1.0.0

### Major Changes

- 9467ce2: Button 对齐 Ant Design Vue 属性：variant 改为 type，默认类型改为 default，secondary 改为 default，文字按钮使用 text，危险状态使用 danger；默认尺寸 medium 改为 middle。增加 block、ghost、shape、href、target、htmlType 和延迟 loading。原生表单类型通过 htmlType 设置，移除旧的提交与重置演示，同步更新内部调用、文档与类型导出。

### Minor Changes

- 6be602a: 新增 Select、Dropdown、Radio / RadioGroup、Checkbox / CheckboxGroup、Tree、Transfer、Alert 和 Switch，提供受控绑定、禁用状态、键盘交互、完整类型和按需样式。下拉浮层跟随滚动并避让边缘；树支持关联及独立勾选，穿梭框支持筛选与双向移动。
- 6be602a: 发布 Auro UI 首个版本：Vue 3 组件、独立工具入口、完整类型、文档、示例与自动发布流程。

### Patch Changes

- 6be602a: 修复轮播淡入模式下减少动态效果设置未覆盖过渡动画的问题。
