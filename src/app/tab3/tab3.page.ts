import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false
})
export class Tab3Page {

  constructor(private router: Router) { }

  navigateToDoctors() {
    this.router.navigate(['/tabs/tab3/doctors']);
  }

  navigateToRooms() {
    this.router.navigate(['/tabs/tab3/rooms']);
  }

  navigateToPrescriptions() {
    this.router.navigate(['/tabs/tab3/prescriptions']);
  }

  navigateToMedications() {
    this.router.navigate(['/tabs/tab3/medications']);
  }

}
