import { FileReceiver } from './components/file-receiver.js';
export { FileReceiver } from './components/file-receiver.js';
export type {
  FileReceiverStatus,
  FileReceiverItem,
  FileRejection,
  FileUpload,
  FileReceiverInstance,
} from './components/file-receiver.js';
import { UndoAction } from './components/undo-action.js';
export { UndoAction } from './components/undo-action.js';
export type {
  UndoActionRun,
  UndoActionState,
  UndoActionInstance,
} from './components/undo-action.js';
import { DateRangePicker } from './components/date-range-picker.js';
export { DateRangePicker } from './components/date-range-picker.js';
export type { DateRange, DateRangePreset } from './components/date-range-picker.js';
import { CreatableSelect } from './components/creatable-select.js';
export { CreatableSelect } from './components/creatable-select.js';
export type { CreateOption } from './components/creatable-select.js';
import { Pagination } from './components/pagination.js';
export { Pagination } from './components/pagination.js';
import { Breadcrumb } from './components/breadcrumb.js';
export { Breadcrumb } from './components/breadcrumb.js';
import { Collapse } from './components/collapse.js';
export { Collapse } from './components/collapse.js';
export type { PaginationChange } from './components/pagination.js';
export type { BreadcrumbItem } from './components/breadcrumb.js';
export type { CollapseItem, CollapseKey } from './components/collapse.js';
import { Segmented } from './components/segmented.js';
export { Segmented } from './components/segmented.js';
export type { SegmentedOption, SegmentedSize } from './components/segmented.js';
import { Textarea } from './components/textarea.js';
export { Textarea } from './components/textarea.js';
export type { TextareaAutosize, TextareaInstance } from './components/textarea.js';
import { InlineEdit } from './components/inline-edit.js';
export { InlineEdit } from './components/inline-edit.js';
export type {
  InlineEditInstance,
  InlineEditValidator,
  InlineEditSave,
} from './components/inline-edit.js';
import { CopyButton } from './components/copy-button.js';
export { CopyButton } from './components/copy-button.js';
import { BatchInput } from './components/batch-input.js';
export { BatchInput } from './components/batch-input.js';
export type {
  BatchInputType,
  BatchInputResult,
  BatchInputInstance,
  BatchInputIssue,
} from './components/batch-input.js';
import { Select } from './components/select.js';
export { Select } from './components/select.js';
import { Dropdown } from './components/dropdown.js';
export { Dropdown } from './components/dropdown.js';
import { Radio, RadioGroup } from './components/radio.js';
export { Radio, RadioGroup } from './components/radio.js';
import { Checkbox, CheckboxGroup } from './components/checkbox.js';
export { Checkbox, CheckboxGroup } from './components/checkbox.js';
import { Tree } from './components/tree.js';
export { Tree } from './components/tree.js';
import { Transfer } from './components/transfer.js';
export { Transfer } from './components/transfer.js';
import { Alert } from './components/alert.js';
export { Alert } from './components/alert.js';
import { Switch } from './components/switch.js';
export { Switch } from './components/switch.js';
import type { App } from 'vue';
import { focus, autoScroll } from './directives.js';
import { Button } from './components/button.js';
export { Button } from './components/button.js';
import { Input } from './components/input.js';
export { Input } from './components/input.js';
import { Space } from './components/space.js';
export { Space } from './components/space.js';
import { Icon } from './components/icon.js';
export { Icon, iconNames } from './components/icon.js';
export type { IconName } from './components/icon.js';
import { HeaderMenu } from './components/header-menu.js';
export { HeaderMenu } from './components/header-menu.js';
import { Menu } from './components/menu.js';
export { Menu } from './components/menu.js';
import { Modal } from './components/modal.js';
export { Modal } from './components/modal.js';
import { Table } from './components/table.js';
export { Table } from './components/table.js';
import { QueryTable } from './components/query-table.js';
export { QueryTable } from './components/query-table.js';
import { Layout, LayoutHeader } from './components/layout.js';
export { Layout, LayoutHeader } from './components/layout.js';
import { Tag } from './components/tags.js';
export { Tag, Tags } from './components/tags.js';
import { Carousel } from './components/carousel.js';
export { Carousel } from './components/carousel.js';
import { Scrollbar } from './components/scrollbar.js';
export { Scrollbar } from './components/scrollbar.js';
import { Login } from './components/login.js';
export { Login } from './components/login.js';
import { VerificationCode } from './components/verification-code.js';
export { VerificationCode } from './components/verification-code.js';
import { Badge } from './components/badge.js';
export { Badge } from './components/badge.js';
export type { BadgeType } from './components/badge.js';
export type {
  MenuItem,
  TableColumn,
  TableRow,
  TableSort,
  TableRowKey,
} from './components/shared.js';
export type { QueryTableChange } from './components/query-table.js';
export type { InputInstance } from './components/input.js';
export type { CarouselItem } from './components/carousel.js';
export type { ButtonType, ButtonSize, ButtonShape, ButtonLoading } from './components/button.js';
export type { TagTone } from './components/tags.js';
export type { LoginValues } from './components/login.js';
declare const __AURO_VERSION__: string;
export const version = typeof __AURO_VERSION__ === 'undefined' ? 'development' : __AURO_VERSION__;
const components = {
  FileReceiver,
  UndoAction,
  DateRangePicker,
  CreatableSelect,
  Pagination,
  Breadcrumb,
  Collapse,
  Segmented,
  Textarea,
  InlineEdit,
  CopyButton,
  BatchInput,
  Select,
  Dropdown,
  Radio,
  RadioGroup,
  Checkbox,
  CheckboxGroup,
  Tree,
  Transfer,
  Alert,
  Switch,
  Button,
  Input,
  Space,
  Icon,
  HeaderMenu,
  Menu,
  Modal,
  Table,
  QueryTable,
  Layout,
  LayoutHeader,
  Tag,
  Carousel,
  Scrollbar,
  Login,
  VerificationCode,
  Badge,
};
export default {
  install(app: App) {
    for (const component of Object.values(components)) app.use(component);
    app.directive('au-focus', focus);
    app.directive('au-auto-scroll', autoScroll);
  },
  version,
};

export type { ChoiceOption, ChoiceValue } from './components/shared.js';
export type { SelectValue } from './components/select.js';
export type { DropdownItem } from './components/dropdown.js';
export type { TreeNode } from './components/tree.js';
export type { TransferItem } from './components/transfer.js';
export type { AlertType } from './components/alert.js';
