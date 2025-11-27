import { OneRowNode } from "../core/instants/one-row-node.class";
import { OneFilterModel } from "../core/models/one-filter.model";

export function filterTreeNode<T = any>(node: OneRowNode<T>, filters: OneFilterModel[] | null, quick: string): boolean {

  // Check current node
  const selfMatch = matchesAdvancedFilters(node, filters) && matchesQuickFilter(node, quick);

  // Check children recursively
  let childMatch = false;

  if (node.children && node.children.length > 0) {

    childMatch = node.children.map(child => filterTreeNode(child, filters, quick)).some(Boolean);
  }

  // Bubble visibility: show if self OR child matches
  node.visible = selfMatch || childMatch;

  return node.visible;
}

/**
 * Apply advanced per-column filters
 */
export function matchesAdvancedFilters<T = any>(node: OneRowNode<T>, filters: OneFilterModel[] | null): boolean {

  if (!filters || filters.length === 0) return true;

  return filters.every(filter => {

    const val = (node.data[filter.field as keyof T] ?? '').toString().toLowerCase();

    const results = filter.conditions.map(condition => {

      const cmp = (condition.value ?? '').toString().toLowerCase();

      switch (condition.operator) {
        case 'equals': return val === cmp;
        case 'contains': return val.includes(cmp);
        case 'startsWith': return val.startsWith(cmp);
        case 'endsWith': return val.endsWith(cmp);
        case 'greaterThan': return +val > +cmp;
        case 'lessThan': return +val < +cmp;
        default: return true; // Unknown operator = ignore
      }
    });

    return filter.logicOperator === 'AND' ? results.every(Boolean) : results.some(Boolean);
  });
}

/**
 * Apply quick filter across all fields
 */
export function matchesQuickFilter<T = any>(node: OneRowNode<T>, quick: string): boolean {

  if (!quick) return true;

  return Object.values(node.data).some(value =>

    (value ?? '').toString().toLowerCase().includes(quick)
  );
}
