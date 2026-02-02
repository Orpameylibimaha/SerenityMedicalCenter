import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { AuthService, User } from '../services/auth.service';
import { AppointmentsService, Appointment } from '../services/appointments.service';
import { MedicalRecordsService, MedicalRecord } from '../services/medical-records.service';
import { PrescriptionsService } from '../services/prescriptions.service';
import { RoomsService } from '../services/rooms.service';
import { MedicationsService } from '../services/medications.service';
import { AlertController, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';

interface Notification {
  id: number;
  icon: string;
  color: string;
  title: string;
  message: string;
  timestamp: string;
}

interface DashboardStats {
  upcomingAppointments: number;
  activePrescriptions: number;
  activeAdmissions: number;
  recentMedications: number;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnInit, OnDestroy {
  currentUser: User | null = null;
  currentDate = new Date();
  upcomingAppointments: Appointment[] = [];
  isLoadingAppointments = false;
  private userSubscription?: Subscription;
  patientId: number = 2; // Default demo patient ID, same as Tab 4

  stats: DashboardStats = {
    upcomingAppointments: 0,
    activePrescriptions: 0,
    activeAdmissions: 0,
    recentMedications: 0
  };
  isLoadingStats = false;

  notifications: Notification[] = [
    {
      id: 1,
      icon: 'notifications-outline',
      color: 'primary',
      title: 'Pengingat Janji Temu',
      message: 'Anda memiliki janji dengan Dr. Smith besok jam 10:00',
      timestamp: '2 jam yang lalu'
    },
    {
      id: 2,
      icon: 'medkit-outline',
      color: 'success',
      title: 'Resep Siap Diambil',
      message: 'Resep Anda sudah siap diambil di apotek',
      timestamp: '1 hari yang lalu'
    },
    {
      id: 3,
      icon: 'information-circle-outline',
      color: 'tertiary',
      title: 'Info Rumah Sakit',
      message: 'Jam kunjungan baru: 09:00 - 20:00 setiap hari',
      timestamp: '3 hari yang lalu'
    }
  ];

  constructor(
    private authService: AuthService,
    private appointmentsService: AppointmentsService,
    private medicalRecordsService: MedicalRecordsService,
    private prescriptionsService: PrescriptionsService,
    private roomsService: RoomsService,
    private medicationsService: MedicationsService,
    private router: Router,
    public navCtrl: NavController,
    private alertController: AlertController,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    // Check local storage for patient ID fallback, same as Tab 4
    const savedId = localStorage.getItem('selectedPatientId');
    if (savedId) {
      this.patientId = parseInt(savedId);
    }

    // Subscribe to current user changes for reactive updates
    this.userSubscription = this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
      if (user && user.patient_id) {
        this.patientId = user.patient_id;
        this.loadDashboardData();
      } else {
        // Still load with default patientId if no user
        this.loadDashboardData();
      }
    });
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  loadDashboardData() {
    this.loadUpcomingAppointments();
    this.loadDashboardStats();
  }

  loadUpcomingAppointments() {
    console.log('📅 Loading appointments for patient:', this.patientId);

    this.isLoadingAppointments = true;

    // Load all appointments and filter for upcoming only
    this.appointmentsService.getPatientAppointments(this.patientId).subscribe({
      next: (appointments) => {
        console.log('📥 Received appointments:', appointments);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Filter for scheduled appointments that are today or in the future
        this.upcomingAppointments = appointments
          .filter(apt => {
            if (apt.status !== 'scheduled') return false;
            const aptDate = new Date(apt.appointment_date);
            aptDate.setHours(0, 0, 0, 0);
            return aptDate >= today;
          })
          .sort((a, b) => {
            // Sort by date ascending (earliest first)
            return new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime();
          });

        this.isLoadingAppointments = false;
      },
      error: (error) => {
        console.error('❌ Error loading appointments:', error);
        this.isLoadingAppointments = false;
        this.showToast('Gagal memuat janji temu', 'danger');
      }
    });
  }

  handleRefresh(event: any) {
    if (this.currentUser?.patient_id) {
      this.loadDashboardData();
    }

    setTimeout(() => {
      event.target.complete();
    }, 1500);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'completed':
      case 'dispensed':
      case 'discharged':
      case 'active': // for admission
        return 'success';
      case 'scheduled':
      case 'pending':
        return 'warning';
      case 'cancelled':
      case 'outpatient':
        return 'medium';
      case 'occupied':
        return 'danger';
      default:
        return 'primary';
    }
  }

  getStatusText(status: string): string {
    const translations: { [key: string]: string } = {
      'scheduled': 'Terjadwal',
      'completed': 'Selesai',
      'cancelled': 'Dibatalkan',
      'no-show': 'Tidak Hadir',
      'pending': 'Menunggu',
      'dispensed': 'Diserahkan',
      'active': 'Aktif',
      'discharged': 'Selesai',
      'outpatient': 'Rawat Jalan',
      'inpatient': 'Rawat Inap'
    };
    return translations[status] || status;
  }

  navigateTo(destination: string) {
    switch (destination) {
      case 'book-appointment':
        this.navCtrl.navigateForward('/tabs/tab3/doctors');
        break;
      case 'medical-records':
        this.navCtrl.navigateForward('/tabs/tab4');
        break;
      case 'prescriptions':
        this.navCtrl.navigateForward('/tabs/tab3/prescriptions');
        break;
      case 'doctors':
        this.navCtrl.navigateForward('/tabs/tab3/doctors');
        break;
      case 'room-booking':
        this.navCtrl.navigateForward('/tabs/tab3/rooms');
        break;
      case 'emergency':
        this.showEmergencyAlert();
        break;
    }
  }

  async showEmergencyAlert() {
    const alert = await this.alertController.create({
      header: 'Kontak Darurat',
      message: 'Hotline Darurat: 119<br><br>Darurat Rumah Sakit: (021) 555-0100',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Hubungi 119',
          handler: () => {
            window.location.href = 'tel:119';
          }
        }
      ]
    });

    await alert.present();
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

  loadDashboardStats() {
    console.log('Loading dashboard stats for patient:', this.patientId);

    this.isLoadingStats = true;

    // Load all appointments and count upcoming
    this.appointmentsService.getPatientAppointments(this.patientId).subscribe({
      next: (appointments) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = appointments.filter(apt => {
          if (apt.status !== 'scheduled') return false;
          const aptDate = new Date(apt.appointment_date);
          aptDate.setHours(0, 0, 0, 0);
          return aptDate >= today;
        });

        this.stats.upcomingAppointments = upcoming.length;
        console.log(' Upcoming appointments count:', this.stats.upcomingAppointments);
      },
      error: (err) => console.error('Error loading appointments count:', err)
    });

    // Load active prescriptions count
    this.prescriptionsService.getPatientPrescriptions(this.patientId, 'pending').subscribe({
      next: (prescriptions) => {
        this.stats.activePrescriptions = prescriptions.length;
        console.log('✅ Active prescriptions count:', this.stats.activePrescriptions);
      },
      error: (err) => console.error('❌ Error loading prescriptions count:', err)
    });

    // Load active admissions count
    this.roomsService.getPatientAdmissions(this.patientId).subscribe({
      next: (admissions) => {
        this.stats.activeAdmissions = admissions.filter(a => a.status === 'active').length;
        console.log('✅ Active admissions count:', this.stats.activeAdmissions);
        this.isLoadingStats = false;
      },
      error: (err) => {
        console.error('❌ Error loading admissions count:', err);
        this.isLoadingStats = false;
      }
    });

    // Load recent medications count (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    this.medicationsService.getPatientPurchases(this.patientId).subscribe({
      next: (purchases: any[]) => {
        this.stats.recentMedications = purchases.filter((p: any) => {
          const purchaseDate = new Date(p.purchase_date);
          return purchaseDate >= thirtyDaysAgo;
        }).length;
        console.log('✅ Recent medications count:', this.stats.recentMedications);
      },
      error: (err: any) => console.error('❌ Error loading medications count:', err)
    });
  }

  async onLogout() {
    const alert = await this.alertController.create({
      header: 'Keluar',
      message: 'Apakah Anda yakin ingin keluar?',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Keluar',
          handler: () => {
            this.authService.logout().subscribe({
              next: () => {
                this.router.navigate(['/login']);
              },
              error: (error) => {
                console.error('Logout error:', error);
                // Still logout locally even if API fails
                localStorage.clear();
                this.router.navigate(['/login']);
              }
            });
          }
        }
      ]
    });

    await alert.present();
  }
}
