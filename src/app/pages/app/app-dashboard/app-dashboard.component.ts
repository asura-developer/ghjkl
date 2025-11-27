import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-app-dashboard',
  templateUrl: './app-dashboard.component.html',
  styleUrls: ['./app-dashboard.component.scss'],
})
export class AppDashboardComponent {

  height: string = (window.innerHeight - 176 - 48) + 'px';
  
  constructor() {}

  ngOnInit(): void { this.gridFixedSize(); }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = window.innerHeight - 176 - 48;

    if (grid_height <= 400) { grid_height = 400; }

    this.height = grid_height + 'px';
  }
}
