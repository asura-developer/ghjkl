  /**
   * Generate Cell Field
   * @param rowIndex 
   * @param field 
   * @returns 
   */
  export function getCellField(rowIndex: number, field: string): string {

    return `${rowIndex}--${field}`;
  }

  export function getCellKey(rowId: string, field: string): string {

    return `${rowId}--${field}`;
  }

  /**
   * Get Value From Data Field
   */
  export function getFieldValue<T>(data: T, field: string): string {
  
    return field?.split('.')?.reduce((obj, key) => obj?.[key], data) as string;
  }