import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PatientsService, Patient } from '../services/patients.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {
  patients: Patient[] = [];
  isLoading = false;
  searchTerm = '';
  selectedFilter = 'all';

  constructor(
    private patientsService: PatientsService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.loadPatients();
  }

  loadPatients() {
    this.isLoading = true;

    const status = this.selectedFilter === 'all' ? undefined : this.selectedFilter;

    this.patientsService.getPatients(this.searchTerm, status).subscribe({
      next: (patients) => {
        this.patients = patients;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading patients:', error);
        this.isLoading = false;
        this.showToast('Gagal memuat data pasien', 'danger');
      }
    });
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value || '';
    this.loadPatients();
  }

  filterPatients(filter: string) {
    this.selectedFilter = filter;
    this.loadPatients();
  }

  handleRefresh(event: any) {
    this.loadPatients();
    setTimeout(() => {
      event.target.complete();
    }, 1500);
  }

  loadMore(event: any) {
    // Implement pagination if needed
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }

  calculateAge(dateOfBirth: string): number {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'active': 'success',
      'outpatient': 'primary',
      'inpatient': 'warning',
      'discharged': 'medium',
      'inactive': 'medium'
    };
    return colors[status] || 'medium';
  }

  getStatusText(status: string): string {
    const translations: { [key: string]: string } = {
      'active': 'Aktif',
      'outpatient': 'Rawat Jalan',
      'inpatient': 'Rawat Inap',
      'discharged': 'Pulang',
      'inactive': 'Tidak Aktif'
    };
    return translations[status] || status;
  }

  viewPatientDetail(id: number) {
    this.router.navigate(['/tabs/tab2/detail', id]);
  }

  editPatient(id: number) {
    this.router.navigate(['/tabs/tab2/edit', id]);
  }

  navigateToAddPatient() {
    this.router.navigate(['/tabs/tab2/add']);
  }

  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom',
      color
    });
    await toast.present();
  }
}
