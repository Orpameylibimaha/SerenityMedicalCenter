import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export interface MedicalRecord {
    id: number;
    patient_id: number;
    doctor_id: number;
    visit_date: string;
    diagnosis: string;
    symptoms?: string;
    treatment?: string;
    notes?: string;
    doctor_name?: string;
    doctor_specialization?: string;
}

export interface ApiResponse {
    success: boolean;
    message: string;
    data?: any;
}

@Injectable({
    providedIn: 'root'
})
export class MedicalRecordsService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getPatientRecords(patientId: number): Observable<MedicalRecord[]> {
        return this.http.get<ApiResponse>(`${this.apiUrl}/medical_records.php?patient_id=${patientId}`)
            .pipe(
                map(response => response.success ? response.data : [])
            );
    }

    getRecentRecord(patientId: number): Observable<MedicalRecord | null> {
        return this.http.get<ApiResponse>(`${this.apiUrl}/medical_records.php?patient_id=${patientId}`)
            .pipe(
                map(response => {
                    if (response.success && response.data && response.data.length > 0) {
                        // Return most recent record (assuming sorted by visit_date desc)
                        return response.data[0];
                    }
                    return null;
                })
            );
    }

    createRecord(recordData: any): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(`${this.apiUrl}/medical_records.php`, recordData);
    }
}
