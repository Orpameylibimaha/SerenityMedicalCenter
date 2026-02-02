import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { PrescriptionsService, Prescription } from '../../services/prescriptions.service';

@Component({
  selector: 'app-prescription-detail',
  templateUrl: './prescription-detail.page.html',
  styleUrls: ['./prescription-detail.page.scss'],
  standalone: false
})
export class PrescriptionDetailPage implements OnInit {
  prescription: Prescription | null = null;
  loading: boolean = true;
  dispensing: boolean = false;
  prescriptionId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private prescriptionsService: PrescriptionsService,
    private toastController: ToastController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.prescriptionId = parseInt(this.route.snapshot.paramMap.get('id') || '0');
    if (this.prescriptionId) {
      this.loadPrescription();
    }
  }

  async loadPrescription() {
    this.loading = true;
    try {
      this.prescription = await this.prescriptionsService.getPrescriptionById(this.prescriptionId).toPromise() || null;
    } catch (error) {
      console.error('Error loading prescription:', error);
      this.showToast('Gagal memuat resep', 'danger');
    } finally {
      this.loading = false;
    }
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'pending': 'Belum Ditebus',
      'dispensed': 'Sudah Ditebus',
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

  async dispensePrescription() {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Penebusan',
      message: 'Apakah Anda yakin ingin menandai resep ini sebagai sudah ditebus?',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Ya, Tebus',
          handler: () => {
            this.processDispense();
          }
        }
      ]
    });

    await alert.present();
  }

  async processDispense() {
    this.dispensing = true;
    try {
      await this.prescriptionsService.dispensePrescription(this.prescriptionId).toPromise();
      this.showToast('Resep berhasil ditebus', 'success');
      this.loadPrescription(); // Reload to update status
    } catch (error) {
      console.error('Error dispensing prescription:', error);
      this.showToast('Gagal menebus resep', 'danger');
    } finally {
      this.dispensing = false;
    }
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
