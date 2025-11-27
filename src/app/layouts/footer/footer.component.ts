import { Component } from '@angular/core';
import { SharedPreference } from 'src/app/core/storages/shared-preference';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {

  intervalId: any;
  currentDate: any;

  ngOnInit() {

    this.intervalId = setInterval(() => {

      const timezone = SharedPreference.getTimezone();

      this.currentDate = new Date().toLocaleString("en-US", { timeZone: timezone ?? 'UTC' });

    }, 1000);
  }

  ngOnDestroy() {

    clearInterval(this.intervalId);
  }
}
