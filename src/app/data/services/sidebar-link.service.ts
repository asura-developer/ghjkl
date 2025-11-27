import { Injectable } from '@angular/core';
// import { PATHS } from 'src/app/config/paths';

@Injectable({
  providedIn: 'root'
})

export class SidebarLinkService {

  path(value?: string): string {

    switch (value) {

      // Application
      case "":
      case "/":
      case "DASHBOARD": return `/application`;
      case "CALENDAR": return `/application`;

      case "LSTSHP": return "/application";
      case "LSTCSM": return `/application`;
      case "LSTAGN": return `/application`;
      case "LSTQTT": return `/application`;

      // Sales & Marketing
      case "/sales-marketing":
      case "SMKLAYOUT": return "/sales-marketing";

      case "LSTSLG": return "/sales-marketing";
      case "LSTSLT": return "/sales-marketing";
      case "LSTSLM": return "/sales-marketing";

      case "LSTFRC": return "/sales-marketing";
      case "LSTFCZ": return "/sales-marketing";
      case "LSTSCHG": return "/sales-marketing";

      // Miscellaneous
      case "/miscellaneous":
      case "MCLLAYOUT": return "/miscellaneous";

      case "LSTCMT": return "/miscellaneous";
      case "LSTCMD": return "/miscellaneous";
      case "LSTCHP": return "/miscellaneous";
      case "LSTCSE": return "/miscellaneous";

      // Administrator
      case "/administrator":
      case "ADMLAYOUT": return "/administrator";

      case "LSTBRN": return "/administrator";
      case "LSTUAU": return "/administrator";
      case "LSTSIT": return "/administrator";

      case "LSTCSA": return "/administrator";
      case "LSTSSR": return "/administrator";
      case "LSTMBR": return "/administrator";

      case "LSTCTR": return "/administrator";
      case "LSTPRV": return "/administrator";
      case "LSTDST": return "/administrator";
      case "LSTCOM": return "/administrator";
      case "LSTVLG": return "/administrator";

      default: return "/application";
    }
  }
}
