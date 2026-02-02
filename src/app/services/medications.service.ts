import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Medication {
    id: number;
    name: string;
    generic_name?: string;
    category?: string;
    dosage_form?: string;
    strength?: string;
    price: number;
    stock: number;
    description?: string;
    manufacturer?: string;
    created_at?: string;
    updated_at?: string;
}

export interface PurchaseRequest {
    patient_id: number;
    medicine_id: number;
    quantity: number;
    unit_price: number;
    total_price: number;
    notes?: string;
}

export interface MedicationPurchase {
    id: number;
    patient_id: number;
    medicine_id: number;
    quantity: number;
    unit_price: number;
    total_price: number;
    purchase_date: string;
    status: string;
    medicine_name?: string;
    generic_name?: string;
    category?: string;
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
export class MedicationsService {
    private apiUrl = `${environment.apiUrl}/medications.php`;
    private purchasesUrl = `${environment.apiUrl}/medication_purchases.php`;

    constructor(private http: HttpClient) { }

    /**
     * Get list of medications with optional filters
     */
    getMedications(
        search?: string,
        category?: string,
        inStockOnly?: boolean
    ): Observable<Medication[]> {
        let params = new HttpParams();

        if (search) {
            params = params.set('search', search);
        }
        if (category) {
            params = params.set('category', category);
        }
        if (inStockOnly) {
            params = params.set('in_stock', 'true');
        }

        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get medication by ID
     */
    getMedicationById(id: number): Observable<Medication | null> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?id=${id}`).pipe(
            map(response => response.success ? response.data : null),
            catchError(this.handleError)
        );
    }

    /**
     * Get purchase history for a patient
     */
    getPurchaseHistory(patientId: number): Observable<MedicationPurchase[]> {
        const params = new HttpParams().set('patient_id', patientId.toString());
        return this.http.get<MedicationPurchase[]>(this.purchasesUrl, { params });
    }

    /**
     * Get list of medication categories
     */
    getCategories(): Observable<string[]> {
        return this.http.get<ApiResponse>(`${this.apiUrl}?action=categories`).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get medications by category
     */
    getMedicationsByCategory(category: string): Observable<Medication[]> {
        const params = new HttpParams().set('category', category);
        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get in-stock medications only
     */
    getInStockMedications(): Observable<Medication[]> {
        const params = new HttpParams().set('in_stock', 'true');
        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Get low-stock medications
     */
    getLowStockMedications(): Observable<Medication[]> {
        const params = new HttpParams().set('low_stock', 'true');
        return this.http.get<ApiResponse>(this.apiUrl, { params }).pipe(
            map(response => response.success ? response.data : []),
            catchError(this.handleError)
        );
    }

    /**
     * Purchase medication
     */
    purchaseMedication(data: PurchaseRequest): Observable<any> {
        const purchaseApiUrl = `${environment.apiUrl}/medication_purchases.php`;
        return this.http.post<any>(purchaseApiUrl, data).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Get patient purchases
     */
    getPatientPurchases(patientId: number): Observable<MedicationPurchase[]> {
        const purchaseApiUrl = `${environment.apiUrl}/medication_purchases.php`;
        const params = new HttpParams().set('patient_id', patientId.toString());
        return this.http.get<MedicationPurchase[]>(purchaseApiUrl, { params }).pipe(
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('MedicationsService Error:', error);
        throw error;
    }
}
