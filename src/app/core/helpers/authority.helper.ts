import { SharedPreference } from "../storages/shared-preference";

/**
 * Determines if the user possesses at least one of the required authorities.
 */
export function hasRequiredAuthority(requiredAuthorities: string[]): boolean {

    const userAuthorities = SharedPreference.getSystemFunctions()?.map(auth => auth.systemAuthorityCode) ?? [];

    if (!userAuthorities || !requiredAuthorities || requiredAuthorities?.length === 0) {
  
      return false;
    }
  
    return requiredAuthorities.some(required => userAuthorities.includes(required));
}