import { UserAuthSelection } from "./user-auth.model";

export interface CheckPoint {

  checkPointId:           string;
  checkPointCode:         string;
  checkPointStatusCode:   string;
  checkPointTitle:        string;
  nextWordTitle?:         string;
  pushNotificationStatus: number;
  notificationTitle:      string;
  notificationMessage:    string;
  iconUrl:                string;
  activeAt:               Date;
  expireAt:               Date;
  enableStatus:           number;
  createdAt:              Date;
  updatedAt:              Date;
  createdBy:              UserAuthSelection;
  updatedBy:              UserAuthSelection;
}

export interface CheckPointSelection {
  checkPointId?:           string;
  checkPointCode?:         string;
  checkPointTitle?:   string;
}
