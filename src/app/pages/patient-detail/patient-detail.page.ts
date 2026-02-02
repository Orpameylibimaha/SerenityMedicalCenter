import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientsService, Patient } from '../../services/patients.service';
import { MedicalRecordsService, MedicalRecord } from '../../services/medical-records.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
    selector: 'app-patient-detail',
    templateUrl: './patient-detail.page.html',
    styleUrls: ['./patient-detail.page.scss'],
    standalone: false,
})
export class PatientDetailPage implements OnInit {
    patient: Patient | null = null;
    medicalRecords: MedicalRecord[] = [];
    isLoading = false;
    patientId: number = 0;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private patientsService: PatientsService,
        private medicalRecordsService: MedicalRecordsService,
        private alertController: AlertController,
        private toastController: ToastController
    ) { }

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.patientId = parseInt(id, 10);
            this.loadPatientDetail();
            this.loadMedicalRecords();
        }
    }

    loadPatientDetail() {
        this.isLoading = true;
        this.patientsService.getPatientById(this.patientId).subscribe({
            next: (patient) => {
                this.patient = patient;
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading patient:', error);
                this.isLoading = false;
                this.showToast('Gagal memuat data pasien', 'danger');
            }
        });
    }

    loadMedicalRecords() {
        this.medicalRecordsService.getPatientRecords(this.patientId).subscribe({
            next: (records) => {
                this.medicalRecords = records.slice(0, 5); // Show last 5 records
            },
            error: (error) => {
                console.error('Error loading medical records:', error);
            }
        });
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

    editPatient() {
        this.router.navigate(['/tabs/tab2/edit', this.patientId]);
    }

    async deletePatient() {
        const alert = await this.alertController.create({
            header: 'Hapus Pasien',
            message: `Apakah Anda yakin ingin menghapus ${this.patient?.full_name}?`,
            buttons: [
                {
                    text: 'Batal',
                    role: 'cancel'
                },
                {
                    text: 'Hapus',
                    role: 'destructive',
                    handler: () => {
                        this.performDelete();
                    }
                }
            ]
        });

        await alert.present();
    }

    performDelete() {
        this.patientsService.deletePatient(this.patientId).subscribe({
            next: (response) => {
                this.showToast('Pasien berhasil dihapus', 'success');
                this.router.navigate(['/tabs/tab2']);
            },
            error: (error) => {
                console.error('Error deleting patient:', error);
                this.showToast('Gagal menghapus pasien', 'danger');
            }
        });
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
