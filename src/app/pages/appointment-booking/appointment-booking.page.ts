import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NavController, ToastController, AlertController } from '@ionic/angular';
import { DoctorsService, Doctor } from '../../services/doctors.service';
import { AppointmentsService } from '../../services/appointments.service';

@Component({
  selector: 'app-appointment-booking',
  templateUrl: './appointment-booking.page.html',
  styleUrls: ['./appointment-booking.page.scss'],
  standalone: false
})
export class AppointmentBookingPage implements OnInit {
  doctor: Doctor | null = null;
  doctorId: number = 0;

  patientId: number | null = null;
  appointmentDate: string = new Date().toISOString();
  timeSlot: string = '';
  complaint: string = '';

  loading: boolean = false;
  minDate: string = new Date().toISOString();

  timeSlots = [
    { value: '09:00', label: '09.00 WIB' },
    { value: '11:00', label: '11.00 WIB' },
    { value: '14:00', label: '14.00 WIB' },
    { value: '16:00', label: '16.00 WIB' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private navCtrl: NavController,
    private doctorsService: DoctorsService,
    private appointmentsService: AppointmentsService,
    private toastController: ToastController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.doctorId = parseInt(this.route.snapshot.paramMap.get('id') || '0');
    if (this.doctorId) {
      this.loadDoctor();
    }

    // Auto-fill patient ID if saved
    const savedPatientId = localStorage.getItem('selectedPatientId');
    if (savedPatientId) {
      this.patientId = parseInt(savedPatientId);
    }
  }

  async loadDoctor() {
    try {
      this.doctor = await this.doctorsService.getDoctorById(this.doctorId).toPromise() || null;
    } catch (error) {
      console.error('Error loading doctor:', error);
      this.showToast('Gagal memuat data dokter', 'danger');
    }
  }

  isFormValid(): boolean {
    return !!(this.patientId && this.appointmentDate && this.timeSlot);
  }

  async submitBooking() {
    if (!this.isFormValid()) return;

    this.loading = true;

    try {
      const date = this.appointmentDate.split('T')[0];

      await this.appointmentsService.createAppointment({
        patient_id: this.patientId!,
        doctor_id: this.doctorId,
        appointment_date: date,
        time_slot: this.timeSlot,
        complaint: this.complaint
      }).toPromise();

      // Save patient ID for future convenience
      localStorage.setItem('selectedPatientId', this.patientId!.toString());

      await this.showAlert('Berhasil', 'Janji temu berhasil dibuat!');
      this.navCtrl.back();

    } catch (error) {
      console.error('Error creating appointment:', error);
      this.showToast('Gagal membuat janji temu', 'danger');
    } finally {
      this.loading = false;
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
