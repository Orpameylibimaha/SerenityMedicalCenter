import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientsService } from '../../services/patients.service';
import { ToastController } from '@ionic/angular';

@Component({
    selector: 'app-patient-form',
    templateUrl: './patient-form.page.html',
    styleUrls: ['./patient-form.page.scss'],
    standalone: false,
})
export class PatientFormPage implements OnInit {
    patientForm: FormGroup;
    isEditMode = false;
    isSubmitting = false;
    patientId: number = 0;
    maxDate = new Date().toISOString();

    constructor(
        private fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private patientsService: PatientsService,
        private toastController: ToastController
    ) {
        this.patientForm = this.fb.group({
            full_name: ['', Validators.required],
            date_of_birth: ['', Validators.required],
            gender: ['', Validators.required],
            phone: ['', Validators.required],
            email: [''],
            address: [''],
            blood_type: [''],
            allergies: [''],
            emergency_contact_name: [''],
            emergency_contact_phone: ['']
        });
    }

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.patientId = parseInt(id, 10);
            this.loadPatient();
        }
    }

    loadPatient() {
        this.patientsService.getPatientById(this.patientId).subscribe({
            next: (patient) => {
                if (patient) {
                    // Convert date to ISO format for ion-datetime
                    let dobValue = patient.date_of_birth;
                    if (dobValue && !dobValue.includes('T')) {
                        // If date is in YYYY-MM-DD format, convert to ISO
                        dobValue = new Date(dobValue + 'T00:00:00').toISOString();
                    }

                    this.patientForm.patchValue({
                        full_name: patient.full_name,
                        date_of_birth: dobValue,
                        gender: patient.gender,
                        phone: patient.phone,
                        email: patient.email || '',
                        address: patient.address || '',
                        blood_type: patient.blood_type || '',
                        allergies: patient.allergies || '',
                        emergency_contact_name: patient.emergency_contact_name || '',
                        emergency_contact_phone: patient.emergency_contact_phone || ''
                    });
                }
            },
            error: (error) => {
                console.error('Error loading patient:', error);
                this.showToast('Gagal memuat data pasien', 'danger');
            }
        });
    }

    onDateChange(event: any) {
        const date = event.detail.value;
        if (date) {
            // Keep the full ISO string for ion-datetime compatibility
            // But we'll extract YYYY-MM-DD only when submitting
            this.patientForm.patchValue({ date_of_birth: date });
        }
    }

    formatDisplayDate(dateString: string): string {
        if (!dateString) return '';

        // Extract date parts directly to avoid timezone issues
        let datePart: string;
        if (dateString.includes('T')) {
            datePart = dateString.split('T')[0];
        } else {
            datePart = dateString;
        }

        const [year, month, day] = datePart.split('-');
        return `${day}/${month}/${year}`;
    }

    onSubmit() {
        if (this.patientForm.valid) {
            this.isSubmitting = true;
            const formData = { ...this.patientForm.value };

            // Convert date_of_birth to YYYY-MM-DD format using local timezone
            if (formData.date_of_birth) {
                const dateObj = new Date(formData.date_of_birth);
                const year = dateObj.getFullYear();
                const month = String(dateObj.getMonth() + 1).padStart(2, '0');
                const day = String(dateObj.getDate()).padStart(2, '0');
                formData.date_of_birth = `${year}-${month}-${day}`;
            }

            if (this.isEditMode) {
                this.updatePatient(formData);
            } else {
                this.createPatient(formData);
            }
        } else {
            this.showToast('Mohon lengkapi semua field yang wajib diisi', 'warning');
        }
    }

    createPatient(data: any) {
        // Auto-generate medical record number
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        data.medical_record_number = `MR${timestamp}${random}`;

        this.patientsService.createPatient(data).subscribe({
            next: (response) => {
                this.isSubmitting = false;
                this.showToast('Pasien berhasil ditambahkan', 'success');
                this.router.navigate(['/tabs/tab2']);
            },
            error: (error) => {
                console.error('Error creating patient:', error);
                this.isSubmitting = false;
                this.showToast('Gagal menambahkan pasien', 'danger');
            }
        });
    }

    updatePatient(data: any) {
        this.patientsService.updatePatient(this.patientId, data).subscribe({
            next: (response) => {
                this.isSubmitting = false;
                this.showToast('Data pasien berhasil diupdate', 'success');
                this.router.navigate(['/tabs/tab2/detail', this.patientId]);
            },
            error: (error) => {
                console.error('Error updating patient:', error);
                this.isSubmitting = false;
                this.showToast('Gagal mengupdate data pasien', 'danger');
            }
        });
    }

    cancel() {
        if (this.isEditMode) {
            this.router.navigate(['/tabs/tab2/detail', this.patientId]);
        } else {
            this.router.navigate(['/tabs/tab2']);
        }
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
