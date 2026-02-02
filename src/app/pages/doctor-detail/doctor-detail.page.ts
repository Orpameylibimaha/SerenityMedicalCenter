import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DoctorsService, Doctor } from '../../services/doctors.service';

@Component({
  selector: 'app-doctor-detail',
  templateUrl: './doctor-detail.page.html',
  styleUrls: ['./doctor-detail.page.scss'],
  standalone: false
})
export class DoctorDetailPage implements OnInit {
  doctor: Doctor | null = null;
  loading: boolean = true;
  doctorId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private doctorsService: DoctorsService
  ) { }

  ngOnInit() {
    this.doctorId = parseInt(this.route.snapshot.paramMap.get('id') || '0');
    this.loadDoctor();
  }

  async loadDoctor() {
    this.loading = true;
    try {
      this.doctor = await this.doctorsService.getDoctorById(this.doctorId).toPromise() || null;
    } catch (error) {
      console.error('Error loading doctor:', error);
    } finally {
      this.loading = false;
    }
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'available': 'Tersedia',
      'busy': 'Sibuk',
      'off-duty': 'Tidak Bertugas'
    };
    return labels[status] || status;
  }

  getDayLabel(day: string): string {
    const days: any = {
      'monday': 'Senin',
      'tuesday': 'Selasa',
      'wednesday': 'Rabu',
      'thursday': 'Kamis',
      'friday': 'Jumat',
      'saturday': 'Sabtu',
      'sunday': 'Minggu'
    };
    return days[day] || day;
  }

  bookAppointment() {
    if (this.doctor) {
      this.router.navigate(['/tabs/tab3/doctors/detail', this.doctor.id, 'booking']);
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  callDoctor() {
    if (this.doctor?.phone) {
      window.location.href = `tel:${this.doctor.phone}`;
    }
  }

  emailDoctor() {
    if (this.doctor?.email) {
      window.location.href = `mailto:${this.doctor.email}`;
    }
  }

}
