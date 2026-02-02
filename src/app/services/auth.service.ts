import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
    id: number;
    username: string;
    email: string;
    full_name: string;
    phone?: string;
    address?: string;
    role: string;
    patient_id?: number;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data?: {
        user: User;
        token: string;
    };
}

export interface RegisterData {
    username: string;
    email: string;
    password: string;
    full_name: string;
    phone: string;
    address?: string;
    date_of_birth?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = environment.apiUrl;
    private currentUserSubject: BehaviorSubject<User | null>;
    public currentUser: Observable<User | null>;

    constructor(private http: HttpClient) {
        const storedUser = localStorage.getItem('currentUser');
        this.currentUserSubject = new BehaviorSubject<User | null>(
            storedUser ? JSON.parse(storedUser) : null
        );
        this.currentUser = this.currentUserSubject.asObservable();
    }

    public get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }

    login(username: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth.php`, {
            action: 'login',
            username,
            password
        }).pipe(
            tap(response => {
                if (response.success && response.data) {
                    // Store user details and token in local storage
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    localStorage.setItem('token', response.data.token);
                    this.currentUserSubject.next(response.data.user);
                }
            })
        );
    }

    register(userData: RegisterData): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth.php`, {
            action: 'register',
            ...userData
        }).pipe(
            tap(response => {
                if (response.success && response.data) {
                    // Automatically log in after successful registration
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    localStorage.setItem('token', response.data.token);
                    this.currentUserSubject.next(response.data.user);
                }
            })
        );
    }

    logout(): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth.php`, {
            action: 'logout'
        }).pipe(
            tap(() => {
                // Remove user from local storage
                localStorage.removeItem('currentUser');
                localStorage.removeItem('token');
                this.currentUserSubject.next(null);
            })
        );
    }

    isAuthenticated(): boolean {
        return !!this.currentUserValue && !!localStorage.getItem('token');
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }
}
