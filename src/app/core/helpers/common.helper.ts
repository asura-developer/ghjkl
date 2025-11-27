import { LocationSelection } from "src/app/data/models/location.model";

/**
 * Converts a string with newline characters (\n) into an array of strings.
 */
export function convertStringToArray(value: string): string[] {
    
    if (!value) return [];

    return value.split('\n').map(line => line.trim());
}

/**
 * Replaces spaces (regular and Khmer zero-width spaces) in a string with a specified character or removes them.
 */
export function replaceSpaces(value: string, replacement: string = ''): string {

  if (!value) return '';

  // Replace regular spaces and Khmer zero-width spaces
  return value.replace(/[\s\u200B]+/g, replacement);
}

/**
 * Generate a location title by concatenating selected location levels.
 */
export function createLocationTitle({ village, commune, district, province, country }: LocationSelection): string {
  
  return [
    village?.villageTitle ?? "",
    commune?.communeTitle ?? "",
    district?.districtTitle ?? "",
    province?.provinceTitle ?? "",
    country?.countryTitle ?? ""
  ].filter(Boolean).join(", ");
}

/**
 * Validates if the required location fields are present in the given location object.
 */
export function validateRequiredLocation(location: LocationSelection, requiredFields: (keyof LocationSelection)[]): boolean {

  const missingFields = requiredFields.filter(field => !location[field]);

  if (missingFields && missingFields.length > 0) return false;

  return true;
}

export function checkValidFileViewerExtension(extension: string): boolean {

  const validExtensions = [
    'doc', 'docx', 'rtf', 'txt', // Word
    'xls', 'xlsx', 'csv', // Excel
    'pdf', // PDF
    'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', // Images
  ];

  return validExtensions.includes(extension);
}