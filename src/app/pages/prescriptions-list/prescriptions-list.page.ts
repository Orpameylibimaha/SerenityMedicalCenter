import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PrescriptionsService, Prescription } from '../../services/prescriptions.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-prescriptions-list',
  templateUrl: './prescriptions-list.page.html',
  styleUrls: ['./prescriptions-list.page.scss'],
  standalone: false
})
export class PrescriptionsListPage implements OnInit {
  prescriptions: Prescription[] = [];
  selectedPatientId: number | null = null;
  selectedStatus: string = '';
  loading: boolean = false;

  constructor(
    private prescriptionsService: PrescriptionsService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    // Try to load patient ID from storage or default
    const savedPatientId = localStorage.getItem('selectedPatientId');
    if (savedPatientId) {
      this.selectedPatientId = parseInt(savedPatientId);
      this.loadPrescriptions();
    }
  }

  async showPatientSelector() {
    const alert = await this.alertController.create({
      header: 'Pilih Pasien',
      message: 'Masukkan ID Pasien',
      inputs: [
        {
          name: 'patientId',
          type: 'number',
          placeholder: 'ID Pasien (contoh: 1)',
          value: this.selectedPatientId || ''
        }
      ],
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'OK',
          handler: (data) => {
            if (data.patientId) {
              this.selectedPatientId = parseInt(data.patientId);
              localStorage.setItem('selectedPatientId', this.selectedPatientId.toString());
              this.loadPrescriptions();
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async loadPrescriptions() {
    if (!this.selectedPatientId) return;

    this.loading = true;
    try {
      const status = this.selectedStatus || undefined;
      this.prescriptions = await this.prescriptionsService
        .getPatientPrescriptions(this.selectedPatientId, status)
        .toPromise() || [];
    } catch (error) {
      console.error('Error loading prescriptions:', error);
      this.showToast('Gagal memuat resep', 'danger');
    } finally {
      this.loading = false;
    }
  }

  filterByStatus(status: string) {
    this.selectedStatus = status;
    this.loadPrescriptions();
  }

  viewPrescriptionDetail(prescriptionId: number) {
    this.router.navigate(['/tabs/tab3/prescriptions/detail', prescriptionId]);
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'pending': 'Pending',
      'dispensed': 'Selesai',
      'cancelled': 'Dibatalkan'
    };
    return labels[status] || status;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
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
