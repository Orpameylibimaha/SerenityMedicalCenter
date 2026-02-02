import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Prescription {
    id: number;
    patient_id: number;
    doctor_id: number;
    appointment_id?: number;
    prescription_date: string;
    notes?: string;
    status: 'pending' | 'dispensed' | 'cancelled';
    patient_name?: string;
    doctor_name?: string;
    specialization_name?: string;
    items?: PrescriptionItem[];
    item_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface PrescriptionItem {
    id: number;
    prescription_id: number;
    medicine_id: number;
    quantity: number;
    dosage?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
    medicine_name?: string;
    generic_name?: string;
    price?: number;
    dosage_form?: string;
}

export interface CreatePrescriptionRequest {
    patient_id: number;
    doctor_id: number;
    appointment_id?: number;
    prescription_date: string;
    notes?: string;
    status?: 'pending' | 'dispensed' | 'cancelled';
    items?: {
        medicine_id: number;
        quantity: number;
        dosage?: string;
        frequency?: string;
        duration?: string;
        instructions?: string;
    }[];
}

interface ApiResponse {
    success: boolean;
    message: string;
    data: any;
}

@Injectable({
    providedIn: 'root'
})
export class PrescriptionsService {
    private apiUrl = `${environment.apiUrl}/prescriptions.php`;

    constructor(private http: HttpClient) { }

    /**
     * Get prescriptions for a patient
     */
    getPatientPrescriptions(
        patientId: number,
        status?: string
    ): Observable<Prescription[]> {
        let params = new HttpParams().set('patient_id', patientId.toString());

        if (status) {
            params = params.set('status', status);
        }

        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get prescription by ID with items
     */
    getPrescriptionById(id: number): Observable<Prescription | null> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?id=${id}`).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Create a new prescription
     */
    createPrescription(prescription: CreatePrescriptionRequest): Observable<Prescription> {
        return this.http.post<ApiResponse>(this.apiUrl, prescription).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Get pending prescriptions for a patient
     */
    getPendingPrescriptions(patientId: number): Observable<Prescription[]> {
        const params = new HttpParams()
            .set('patient_id', patientId.toString())
            .set('status', 'pending');

        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get dispensed prescriptions for a patient
     */
    getDispensedPrescriptions(patientId: number): Observable<Prescription[]> {
        const params = new HttpParams()
            .set('patient_id', patientId.toString())
            .set('status', 'dispensed');

        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Update prescription status
     */
    updatePrescriptionStatus(id: number, status: string): Observable<Prescription> {
        const params = new HttpParams().set('id', id.toString());
        return this.http.put<ApiResponse>(this.apiUrl, { status }, { params }).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Dispense prescription (set status to 'dispensed')
     */
    dispensePrescription(id: number): Observable<Prescription> {
        return this.updatePrescriptionStatus(id, 'dispensed');
    }

    private handleError(error: any): Observable<never> {
        console.error('PrescriptionsService Error:', error);
        throw error;
    }
}
