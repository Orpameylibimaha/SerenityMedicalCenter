import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Appointment {
    id: number;
    patient_id: number;
    doctor_id: number;
    appointment_date: string;
    time_slot: string;
    appointment_time?: string; // Legacy support
    complaint?: string;
    reason?: string;
    status: 'scheduled' | 'completed' | 'cancelled';
    doctor_name?: string;
    patient_name?: string;
    specialization_name?: string;
    doctor_specialization?: string; // Add alias for compatibility
    created_at?: string;
}

export interface CreateAppointmentRequest {
    patient_id: number;
    doctor_id: number;
    appointment_date: string;
    time_slot: string;
    complaint?: string;
    reason?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AppointmentsService {
    private apiUrl = `${environment.apiUrl}/appointments.php`;

    constructor(private http: HttpClient) { }

    getPatientAppointments(patientId: number, status?: string): Observable<Appointment[]> {
        let params = new HttpParams().set('patient_id', patientId.toString());

        if (status) {
            params = params.set('status', status);
        }

        return this.http.get<Appointment[]>(this.apiUrl, { params });
    }

    // Alias for getPatientAppointments to fix Tab1Page error
    getUpcomingAppointments(patientId: number, limit: number = 3): Observable<Appointment[]> {
        // We can ignore limit for now or implement in API
        return this.getPatientAppointments(patientId, 'scheduled');
    }

    getAppointmentById(id: number): Observable<Appointment> {
        const params = new HttpParams().set('id', id.toString());
        return this.http.get<Appointment>(this.apiUrl, { params });
    }

    createAppointment(data: CreateAppointmentRequest): Observable<Appointment> {
        return this.http.post<Appointment>(this.apiUrl, data);
    }

    updateAppointmentStatus(id: number, status: string): Observable<Appointment> {
        const params = new HttpParams().set('id', id.toString());
        return this.http.put<Appointment>(this.apiUrl, { status }, { params });
    }

    cancelAppointment(id: number): Observable<any> {
        const params = new HttpParams().set('id', id.toString());
        return this.http.delete(this.apiUrl, { params });
    }
}
