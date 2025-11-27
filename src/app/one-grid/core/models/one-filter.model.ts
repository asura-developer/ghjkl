/**
 * A single filter applied to a column/field.
 */
export interface OneFilterModel {
  field: string;
  conditions: OneFilterCondition[];
  logicOperator: 'AND' | 'OR';
}

/**
 * A single condition inside a filter.
 */
export interface OneFilterCondition {
  operator:
    | 'equals'
    | 'contains'
    | 'startsWith'
    | 'endsWith'
    | 'greaterThan'
    | 'lessThan';
  value?: string | number;
}
