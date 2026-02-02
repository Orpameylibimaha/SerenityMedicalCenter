import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, ToastController, AlertController } from '@ionic/angular';
import { MedicationsService, Medication } from '../../services/medications.service';

@Component({
  selector: 'app-medication-detail',
  templateUrl: './medication-detail.page.html',
  styleUrls: ['./medication-detail.page.scss'],
  standalone: false
})
export class MedicationDetailPage implements OnInit {
  medication: Medication | null = null;
  medicationId: number = 0;
  quantity: number = 1;
  loading: boolean = true;

  // For demo, we default to patient ID 1 if not set in local storage
  patientId: number = 1;

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private medicationsService: MedicationsService,
    private toastController: ToastController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.medicationId = parseInt(this.route.snapshot.paramMap.get('id') || '0');
    if (this.medicationId) {
      this.loadMedication();
    }

    const savedId = localStorage.getItem('selectedPatientId');
    if (savedId) {
      this.patientId = parseInt(savedId);
    }
  }

  async loadMedication() {
    this.loading = true;
    try {
      this.medication = await this.medicationsService.getMedicationById(this.medicationId).toPromise() || null;
    } catch (error) {
      console.error('Error loading medication:', error);
      this.showToast('Gagal memuat detail obat', 'danger');
    } finally {
      this.loading = false;
    }
  }

  incrementQty() {
    if (this.medication && this.quantity < this.medication.stock) {
      this.quantity++;
    }
  }

  decrementQty() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  async purchaseMedication() {
    if (!this.medication) return;

    const totalPrice = this.medication.price * this.quantity;

    const alert = await this.alertController.create({
      header: 'Konfirmasi Pembelian',
      message: `Beli ${this.quantity} ${this.medication.name} seharga ${this.formatCurrency(totalPrice)}?`,
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Beli Sekarang',
          handler: () => {
            this.processPurchase(totalPrice);
          }
        }
      ]
    });

    await alert.present();
  }

  async processPurchase(totalPrice: number) {
    try {
      await this.medicationsService.purchaseMedication({
        patient_id: this.patientId,
        medicine_id: this.medicationId,
        quantity: this.quantity,
        unit_price: this.medication!.price,
        total_price: totalPrice
      }).toPromise();

      this.showToast('Pembelian berhasil!', 'success');
      this.navCtrl.back();

    } catch (error) {
      console.error('Error processing purchase:', error);
      this.showToast('Gagal memproses pembelian', 'danger');
    }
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
