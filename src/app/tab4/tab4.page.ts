import { Component, OnInit } from '@angular/core';
import { AppointmentsService, Appointment } from '../services/appointments.service';
import { MedicationsService, MedicationPurchase } from '../services/medications.service';
import { PrescriptionsService, Prescription } from '../services/prescriptions.service';
import { RoomsService, Admission } from '../services/rooms.service';
import { LoadingController, ToastController, AlertController } from '@ionic/angular';

@Component({
    selector: 'app-tab4',
    templateUrl: './tab4.page.html',
    styleUrls: ['./tab4.page.scss'],
    standalone: false
})
export class Tab4Page implements OnInit {
    selectedSegment: string = 'appointments';

    appointments: Appointment[] = [];
    purchases: MedicationPurchase[] = [];
    prescriptions: Prescription[] = [];
    admissions: Admission[] = [];

    // Modal State
    isModalOpen: boolean = false;
    selectedItem: any = null;
    detailType: 'appointment' | 'medication' | 'prescription' | 'admission' = 'appointment';
    loading: boolean = false;
    patientId: number = 2; // Default demo patient ID, should come from Auth

    constructor(
        private appointmentsService: AppointmentsService,
        private medicationsService: MedicationsService,
        private prescriptionsService: PrescriptionsService,
        private roomsService: RoomsService,
        private loadingController: LoadingController,
        private toastController: ToastController,
        private alertController: AlertController
    ) { }

    ngOnInit() {
        // Check local storage for patient ID fallback or Auth service
        const savedId = localStorage.getItem('selectedPatientId');
        if (savedId) {
            this.patientId = parseInt(savedId);
        }
    }

    ionViewWillEnter() {
        this.refreshData();
    }

    segmentChanged(ev: any) {
        this.selectedSegment = ev.detail.value;
        this.refreshData();
    }

    async refreshData() {
        this.loading = true;
        try {
            switch (this.selectedSegment) {
                case 'appointments':
                    await this.loadAppointments();
                    break;
                case 'medications':
                    await this.loadPurchases();
                    break;
                case 'prescriptions':
                    await this.loadPrescriptions();
                    break;
                case 'admissions':
                    await this.loadAdmissions();
                    break;
            }
        } catch (error) {
            console.error('Error loading data:', error);
            this.showToast('Gagal memuat data', 'danger');
        } finally {
            this.loading = false;
        }
    }

    async loadAppointments() {
        this.appointments = await this.appointmentsService.getPatientAppointments(this.patientId).toPromise() || [];
    }

    async loadPurchases() {
        this.purchases = await this.medicationsService.getPurchaseHistory(this.patientId).toPromise() || [];
    }

    async loadPrescriptions() {
        this.prescriptions = await this.prescriptionsService.getPatientPrescriptions(this.patientId).toPromise() || [];
    }

    async loadAdmissions() {
        const admissions = await this.roomsService.getPatientAdmissions(this.patientId).toPromise() || [];

        // Calculate estimated cost for active admissions
        this.admissions = admissions.map(admission => {
            const pricePerDay = admission.price_per_day ? Number(admission.price_per_day) : 0;

            if (admission.status === 'active' && (!admission.total_cost || admission.total_cost == 0) && pricePerDay > 0) {
                // Fix for SQL datetime format parsing in some browsers
                const dateStr = admission.admission_date.replace(' ', 'T');
                const start = new Date(dateStr);
                const now = new Date();
                const diffTime = Math.abs(now.getTime() - start.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Round up to at least 1 day
                admission.total_cost = Math.max(1, diffDays) * pricePerDay;
            }
            // Ensure numbers are parsed properly for display
            if (admission.total_cost) admission.total_cost = Number(admission.total_cost);
            return admission;
        });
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

    getStatusLabel(status: string): string {
        const labels: any = {
            'scheduled': 'Terjadwal',
            'completed': 'Selesai',
            'cancelled': 'Dibatalkan',
            'pending': 'Menunggu',
            'dispensed': 'Ditebus',
            'active': 'Dirawat',
            'discharged': 'Pulang',
            'occupied': 'Terisi',
            'available': 'Tersedia'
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
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }

    async openDetail(item: any, type: 'appointment' | 'medication' | 'prescription' | 'admission') {
        this.selectedItem = item;
        this.detailType = type;
        this.isModalOpen = true;

        // If prescription, fetch full details including items
        if (type === 'prescription') {
            const currentLoading = this.loading; // Preserve current loading state
            // Don't set main loading=true as it replaces the list. 
            // We'll rely on *ngIf in template or just live update.

            try {
                const detail = await this.prescriptionsService.getPrescriptionById(item.id).toPromise();
                if (detail) {
                    this.selectedItem = detail;
                }
            } catch (e) {
                console.error('Failed to load prescription detail', e);
            }
        }
    }

    closeDetail() {
        this.isModalOpen = false;
        this.selectedItem = null;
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

    async checkoutAdmission(admission: any) {
        const alert = await this.alertController.create({
            header: 'Konfirmasi Check Out',
            message: `Apakah Anda yakin ingin check out dari Kamar ${admission.room_number}?`,
            buttons: [
                {
                    text: 'Batal',
                    role: 'cancel'
                },
                {
                    text: 'Check Out',
                    handler: async () => {
                        const loading = await this.loadingController.create({
                            message: 'Memproses check out...'
                        });
                        await loading.present();

                        this.roomsService.dischargeAdmission(admission.id).subscribe({
                            next: async () => {
                                await loading.dismiss();
                                this.closeDetail();
                                this.showToast('Berhasil check out. Kamar kini tersedia kembali.', 'success');
                                this.refreshData();
                            },
                            error: async (err) => {
                                await loading.dismiss();
                                console.error('Error during checkout:', err);
                                this.showToast('Gagal melakukan check out', 'danger');
                            }
                        });
                    }
                }
            ]
        });

        await alert.present();
    }
}
