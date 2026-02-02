import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Room {
    id: number;
    room_number: string;
    category_id: number;
    floor: number;
    capacity: number;
    status: 'available' | 'occupied' | 'maintenance';
    facilities?: string;
    price_per_day: number;
    category_name?: string;
    category_description?: string;
    category_facilities?: string;
    category_price?: number;
    current_admission?: Admission;
}

export interface RoomCategory {
    id: number;
    name: string;
    description?: string;
    price_per_day: number;
    facilities?: string;
}

export interface Admission {
    id: number;
    patient_id: number;
    room_id: number;
    doctor_id?: number;
    admission_date: string;
    discharge_date?: string;
    reason?: string;
    notes?: string;
    status: 'active' | 'discharged';
    total_cost?: number;
    created_at?: string;
    room_number?: string;
    room_category?: string;
    price_per_day?: number;
    patient_name?: string;
    doctor_name?: string;
}

export interface RoomStatistics {
    category: string;
    total_rooms: number;
    available: number;
    occupied: number;
    maintenance: number;
}

export interface BookingRequest {
    room_id: number;
    patient_id: number;
    doctor_id?: number;
    admission_date: string;
    reason?: string;
    notes?: string;
}

interface ApiResponse {
    success: boolean;
    message: string;
    data: any;
}

@Injectable({
    providedIn: 'root'
})
export class RoomsService {
    private apiUrl = `${environment.apiUrl}/rooms.php`;
    private admissionsUrl = `${environment.apiUrl}/admissions.php`;

    constructor(private http: HttpClient) { }

    /**
     * Get list of rooms with optional filters
     */
    getRooms(
        categoryId?: number,
        status?: string,
        floor?: number,
        availableOnly?: boolean
    ): Observable<Room[]> {
        let params = new HttpParams();

        if (categoryId) {
            params = params.set('category', categoryId.toString());
        }
        if (status) {
            params = params.set('status', status);
        }
        if (floor) {
            params = params.set('floor', floor.toString());
        }
        if (availableOnly) {
            params = params.set('available', 'true');
        }

        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get room by ID with full details
     */
    getRoomById(id: number): Observable<Room | null> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?id=${id}`).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Get list of room categories
     */
    getCategories(): Observable<RoomCategory[]> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?action=categories`).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get room statistics by category
     */
    getStatistics(): Observable<RoomStatistics[]> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?action=statistics`).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Book a room (create admission)
     */
    bookRoom(booking: BookingRequest): Observable<any> {
        return this.http.post<ApiResponse>(this.apiUrl, booking).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Get admissions history for patient
     */
    getPatientAdmissions(patientId: number, status?: string): Observable<Admission[]> {
        let params = new HttpParams().set('patient_id', patientId.toString());
        if (status) {
            params = params.set('status', status);
        }
        return this.http.get<ApiResponse>(this.admissionsUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get available rooms only
     */
    getAvailableRooms(): Observable<Room[]> {
        const params = new HttpParams().set('available', 'true');
        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Discharge patient (check out from room)
     */
    dischargeAdmission(admissionId: number): Observable<any> {
        return this.http.put<ApiResponse>(`${this.admissionsUrl}?id=${admissionId}`, {
            status: 'discharged'
        }).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('RoomsService Error:', error);
        throw error;
    }
}
