import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RoomsService, Room } from '../../services/rooms.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-room-detail',
  templateUrl: './room-detail.page.html',
  styleUrls: ['./room-detail.page.scss'],
  standalone: false
})
export class RoomDetailPage implements OnInit {
  room: Room | null = null;
  loading: boolean = true;
  roomId: number = 0;

  // Booking Form Vars
  showBookingForm: boolean = false;
  admissionDate: string = new Date().toISOString();
  patientId: number | null = null;
  reason: string = '';
  submitting: boolean = false;
  minDate: string = new Date().toISOString();

  constructor(
    private route: ActivatedRoute,
    private roomsService: RoomsService,
    private toastController: ToastController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.roomId = parseInt(this.route.snapshot.paramMap.get('id') || '0');
    this.loadRoom();

    // Auto-fill patient ID logic
    const savedId = localStorage.getItem('selectedPatientId');
    if (savedId) {
      this.patientId = parseInt(savedId);
    }
  }

  async loadRoom() {
    this.loading = true;
    try {
      this.room = await this.roomsService.getRoomById(this.roomId).toPromise() || null;
    } catch (error) {
      console.error('Error loading room:', error);
      this.showToast('Gagal memuat data kamar', 'danger');
    } finally {
      this.loading = false;
    }
  }

  toggleBookingForm() {
    this.showBookingForm = !this.showBookingForm;
  }

  async submitBooking() {
    if (!this.patientId || !this.admissionDate) {
      this.showToast('Mohon lengkapi data booking', 'warning');
      return;
    }

    this.submitting = true;
    try {
      await this.roomsService.bookRoom({
        room_id: this.roomId,
        patient_id: this.patientId,
        admission_date: this.admissionDate.split('T')[0],
        reason: this.reason
      }).toPromise();

      // Save ID
      localStorage.setItem('selectedPatientId', this.patientId.toString());

      await this.showAlert('Berhasil', 'Kamar berhasil dibooking!');
      this.showBookingForm = false;
      this.loadRoom(); // Refresh status

    } catch (error) {
      console.error('Error booking room:', error);
      this.showToast('Gagal melakukan booking', 'danger');
    } finally {
      this.submitting = false;
    }
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'available': 'Tersedia',
      'occupied': 'Terisi',
      'maintenance': 'Maintenance'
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

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
