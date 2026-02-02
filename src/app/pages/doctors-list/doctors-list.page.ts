import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoctorsService, Doctor, Specialization } from '../../services/doctors.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-doctors-list',
  templateUrl: './doctors-list.page.html',
  styleUrls: ['./doctors-list.page.scss'],
  standalone: false
})
export class DoctorsListPage implements OnInit {
  doctors: Doctor[] = [];
  filteredDoctors: Doctor[] = [];
  specializations: Specialization[] = [];
  searchTerm: string = '';
  selectedSpecialization: number | null = null;
  loading: boolean = true;

  constructor(
    private doctorsService: DoctorsService,
    private router: Router,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.refresh();
  }

  async loadData() {
    this.loading = true;
    try {
      // Load specializations
      this.specializations = await this.doctorsService.getSpecializations().toPromise() || [];

      // Load doctors
      this.doctors = await this.doctorsService.getDoctors().toPromise() || [];
      this.filteredDoctors = [...this.doctors];
    } catch (error) {
      console.error('Error loading doctors:', error);
      this.showToast('Gagal memuat data dokter', 'danger');
    } finally {
      this.loading = false;
    }
  }

  onSearch() {
    this.applyFilters();
  }

  filterBySpecialization(specializationId: number | null) {
    this.selectedSpecialization = specializationId;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.doctors];

    // Filter by search term
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(doctor =>
        doctor.full_name.toLowerCase().includes(term) ||
        doctor.specialization_name?.toLowerCase().includes(term)
      );
    }

    // Filter by specialization
    if (this.selectedSpecialization !== null) {
      filtered = filtered.filter(doctor =>
        doctor.specialization_id === this.selectedSpecialization
      );
    }

    this.filteredDoctors = filtered;
  }

  viewDoctorDetail(doctorId: number) {
    this.router.navigate(['/tabs/tab3/doctors/detail', doctorId]);
  }

  async refresh() {
    await this.loadData();
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'available': 'Tersedia',
      'busy': 'Sibuk',
      'off-duty': 'Tidak Bertugas'
    };
    return labels[status] || status;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  async showToast(message: string, color: string = 'dark') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }

}
