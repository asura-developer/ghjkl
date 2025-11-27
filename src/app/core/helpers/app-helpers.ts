import { format } from 'date-fns';
import * as CryptoJS from 'crypto-js';

export function dateTimeConversion(dateTime: any = null, format: string = '00'): string{

    let dt = dateTime;

    if(dateTime){

      dateTime = dateTime.replace('​', '');
      dateTime = dateTime.replace(' ', '');
      dateTime = dateTime.replace('T', ' ');

      let df = dateTime.split(' ');

      if(df.length == 2){

        let tm = df[1].split(':');

        if(tm.length > 1){

          dt = df[0] + ' ' + tm[0] + ':' + tm[1] + ':' + ((tm.length == 3 && tm[2] != '00') ? tm[2] : (format ? format : '00'));
        }
      }
    }

    return dt;
}

export function timeConversion(time: string, seconds: string = '00'): string {
  if (!time) return null;

  // Split the time into hours and minutes
  const [hours, minutes] = time.split(':');

  // Return the formatted time string with appended seconds
  return `${hours}:${minutes}:${seconds}`;
}

export function convertUnixTimestampToDate(unixTimestamp: number): Date {

  return new Date(unixTimestamp * 1000);
}

export function getCurrentUnixTimestamp(): number {

  return Number(Date.parse(format(new Date(), 'yyyy-MM-dd HH:mm:ss'))) / 1000;
}

// Generate HmacSHA512
export function generateHmacSHA512Base64(key: string, data: string): string {

  return CryptoJS.HmacSHA512(data, key).toString(CryptoJS.enc.Base64);
}

// Modify property of object
export function modifyObjectProperty<T, K extends keyof T>(object: T, key: K, value: T[K]): T | undefined {

  if (typeof object !== 'object' || object === null) return undefined;

  // Return new object after modified property value
  return { ...object, [key]: value }
}

/**
 * Swaps two elements in an array.
 *
 * @param array The array to modify.
 * @param index1 The index of the first element to swap.
 * @param index2 The index of the second element to swap.
 * 
 */
export function swapArrayItem<T>(array: T[], index1: number, index2: number) {
  
  let temp = array[index1];

  array[index1] = array[index2];
  array[index2] = temp;
};

/**
 * Generates a random integer by provided digits.
 */
export function generateRandomNumber(digits: number): string {

  if (digits <= 0 || !Number.isInteger(digits)) {
    throw new Error("Number of digits must be a positive integer.");
  }

  let result = "";
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;

  // More secure random number generation if available:
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1); // Use Uint32Array for better distribution
    window.crypto.getRandomValues(arr);
    const randomNumber = arr[0] % (max - min + 1) + min;
    result = randomNumber.toString();

  } else { // Fallback to Math.random (less secure, but works in most environments)
    const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
    result = randomNumber.toString();
  }


  // Pad with leading zeros if necessary (important for specified number of digits)
  while (result.length < digits) {
    result = "0" + result;
  }

  return result;
}