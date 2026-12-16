import type { ChoiceValue } from '../components/shared.js';
export interface TreeNode {
  key: ChoiceValue;
  label: string;
  disabled?: boolean;
  children?: TreeNode[];
}
export interface FlatTreeNode {
  node: TreeNode;
  parent?: ChoiceValue;
  level: number;
  disabled: boolean;
}
export function flattenTree(
  nodes: TreeNode[],
  parent?: ChoiceValue,
  level = 1,
  disabled = false,
): FlatTreeNode[] {
  return nodes.flatMap((node) => [
    { node, parent, level, disabled: disabled || !!node.disabled },
    ...flattenTree(node.children ?? [], node.key, level + 1, disabled || !!node.disabled),
  ]);
}
export function checkableLeaves(node: TreeNode): ChoiceValue[] {
  if (node.disabled) return [];
  return node.children?.length ? node.children.flatMap(checkableLeaves) : [node.key];
}
export function treeCheckState(data: FlatTreeNode[], checked: ChoiceValue[], strict: boolean) {
  const values = new Set(checked);
  const leaves = new Set<ChoiceValue>();
  for (const item of data)
    if (!item.disabled && values.has(item.node.key))
      for (const key of checkableLeaves(item.node)) leaves.add(key);
  const state = (item: FlatTreeNode) => {
    if (strict || item.disabled) return { checked: values.has(item.node.key), mixed: false };
    const keys = checkableLeaves(item.node);
    const count = keys.filter((key) => leaves.has(key)).length;
    return {
      checked: keys.length > 0 && count === keys.length,
      mixed: count > 0 && count < keys.length,
    };
  };
  return { leaves, state };
}
