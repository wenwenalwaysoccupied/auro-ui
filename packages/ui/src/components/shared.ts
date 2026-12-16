import type { App, Component, Plugin } from 'vue';
export function installable<T extends Component>(component: T, name: string): T & Plugin {
  return Object.assign(component, {
    install(app: App) {
      app.component(name, component);
    },
  });
}
export interface MenuItem {
  key: string;
  label: string;
  disabled?: boolean;
  children?: MenuItem[];
}
export interface TableColumn {
  key: string;
  title: string;
  width?: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  compare?: (left: TableRow, right: TableRow) => number;
}
export type TableRow = Record<string, unknown>;

export interface TableSort {
  key: string;
  direction: 'ascending' | 'descending';
}
export type TableRowKey = string | ((row: TableRow, index: number) => string | number);

export type ChoiceValue = string | number;
export interface ChoiceOption {
  value: ChoiceValue;
  label: string;
  disabled?: boolean;
}
