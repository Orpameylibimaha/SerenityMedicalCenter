import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Doctor {
    id: number;
    user_id?: number;
    specialization_id: number;
    full_name: string;
    email?: string;
    phone?: string;
    qualification?: string;
    experience_years: number;
    license_number?: string;
    photo?: string;
    schedule_info?: string;
    consultation_fee: number;
    status: 'available' | 'busy' | 'off-duty';
    rating: number;
    specialization_name?: string;
    specialization_icon?: string;
    specialization_description?: string;
    schedule?: DoctorSchedule[];
    stats?: DoctorStats;
    upcoming_appointments?: number;
}

export interface DoctorSchedule {
    id: number;
    doctor_id: number;
    day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
    start_time: string;
    end_time: string;
    is_available: boolean;
}

export interface DoctorStats {
    total_appointments: number;
}

export interface Specialization {
    id: number;
    name: string;
    description?: string;
    icon?: string;
}

export interface AvailabilityCheck {
    available: boolean;
    schedule?: DoctorSchedule;
    available_slots?: number;
    message?: string;
}

interface ApiResponse {
    success: boolean;
    message: string;
    data: any;
}

@Injectable({
    providedIn: 'root'
})
export class DoctorsService {
    private apiUrl = `${environment.apiUrl}/doctors.php`;

    constructor(private http: HttpClient) { }

    /**
     * Get list of doctors with optional filters
     */
    getDoctors(
        search?: string,
        specializationId?: number,
        status?: string
    ): Observable<Doctor[]> {
        let params = new HttpParams();

        if (search) {
            params = params.set('search', search);
        }
        if (specializationId) {
            params = params.set('specialization', specializationId.toString());
        }
        if (status) {
            params = params.set('status', status);
        }

        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get doctor by ID with full details
     */
    getDoctorById(id: number): Observable<Doctor | null> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?id=${id}`).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Get list of all specializations
     */
    getSpecializations(): Observable<Specialization[]> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?action=specializations`).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get doctor's schedule
     */
    getDoctorSchedule(doctorId: number): Observable<DoctorSchedule[]> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?action=schedule&doctor_id=${doctorId}`).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Check doctor availability for a specific date
     */
    checkAvailability(doctorId: number, date: string): Observable<AvailabilityCheck> {
        return this.http.get<ApiResponse>(
            `${this.apiUrl}?action=check_availability&doctor_id=${doctorId}&date=${date}`
        ).pipe(
            map(response => response.success ? response.data : { available: false }),
            catchError(this.handleError)
        );
    }

    /**
     * Get available doctors only
     */
    getAvailableDoctors(): Observable<Doctor[]> {
        const params = new HttpParams().set('available', 'true');
        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('DoctorsService Error:', error);
        throw error;
    }
}
