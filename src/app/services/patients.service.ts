import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export interface Patient {
    id: number;
    full_name: string;
    date_of_birth: string;
    gender: string;
    phone: string;
    email?: string;
    address?: string;
    blood_type?: string;
    allergies?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    status: string;
    medical_record_number: string;
    age?: number;
    admission_status?: string;
    room_number?: string;
    admission_date?: string;
}

export interface ApiResponse {
    success: boolean;
    message: string;
    data?: any;
}

@Injectable({
    providedIn: 'root'
})
export class PatientsService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getPatients(search?: string, status?: string): Observable<Patient[]> {
        let params = new HttpParams();

        if (search) {
            params = params.set('search', search);
        }

        if (status && status !== 'all') {
            params = params.set('status', status);
        }

        return this.http.get<ApiResponse>(`${this.apiUrl}/patients.php`, { params })
            .pipe(
                map(response => response.success ? response.data : [])
            );
    }

    getPatientById(id: number): Observable<Patient | null> {
        return this.http.get<ApiResponse>(`${this.apiUrl}/patients.php?id=${id}`)
            .pipe(
                map(response => response.success ? response.data : null)
            );
    }

    createPatient(patientData: any): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(`${this.apiUrl}/patients.php`, patientData);
    }

    updatePatient(id: number, patientData: any): Observable<ApiResponse> {
        return this.http.put<ApiResponse>(`${this.apiUrl}/patients.php`, {
            id,
            ...patientData
        });
    }

    deletePatient(id: number): Observable<ApiResponse> {
        return this.http.delete<ApiResponse>(`${this.apiUrl}/patients.php?id=${id}`);
    }

    searchPatients(query: string): Observable<Patient[]> {
        return this.getPatients(query);
    }
}
