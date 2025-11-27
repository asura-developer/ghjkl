// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

const SECRET_KEY = 'b118d017-d72a-46c6-b5ea-165c78b040a7';
const AES_ENCRYPTION_KEY= 'xPtmVDZi3b4qLONRq4Vdb9b8Wtr1b62ybvCqoJuGAlE=';
const AG_GRID_LICENSE_KEY = 'Using_this_{AG_Grid}_Enterprise_key_{AG-070748}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{TL_Air_Express_Co.,_LTD.}_is_granted_a_{Multiple_Applications}_Developer_License_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_need_to_be_licensed_in_addition_to_the_ones_working_with_{AG_Grid}_Enterprise___This_key_has_not_been_granted_a_Deployment_License_Add-on___This_key_works_with_{AG_Grid}_Enterprise_versions_released_before_{2_November_2025}____[v3]_[01]_MTc2MjA0MTYwMDAwMA==da191aeac16ccf6e251fc2180a1f7427';
const ONESIGNAL_APP_ID = 'eeda9cc1-93ae-4303-8e1f-8a1bd1e30924';

// const URL = 'https://api.fwflogistics.tlonesystem.com/';
const URL = 'http://localhost:8484/';
// const URL = 'http://192.168.88.38:8484/';
// const URL = 'http://157.245.53.96:8484/';


const API_REST_V1 = 'api/rest/v1/';
const ENDPOINT_V1 = URL + API_REST_V1;

export const environment = {
  production: false,
  secretKey: SECRET_KEY,
  aesEncryptionKey: AES_ENCRYPTION_KEY,
  agGridLicenseKey: AG_GRID_LICENSE_KEY,
  url: URL,
  endpointV1: URL + API_REST_V1,
  v1: {
    url: ENDPOINT_V1,
    login: ENDPOINT_V1 + 'auth/login',
    logout: ENDPOINT_V1 + 'auth/logout',
    unlockScreen: ENDPOINT_V1 + 'auth/unlock-screen',
    changePassword: ENDPOINT_V1 + 'auth/change-password',
    authTokenAuthority: ENDPOINT_V1 + 'auth/token/authority',
    authenticated: ENDPOINT_V1 + 'auth/authenticated',
    profile: ENDPOINT_V1 + 'auth/profile',
  },
  onesignal: {
    appId: ONESIGNAL_APP_ID,
    restApiKey: '',
    android_channel_id: ''
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
