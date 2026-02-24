import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const BASE = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
    constructor(private http: HttpClient) { }

    // ─── Masters ────────────────────────────────────────────
    getInstitutions(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/institutions`); }
    saveInstitution(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/institutions/${d.id}`, d) : this.http.post(`${BASE}/institutions`, d); }
    deleteInstitution(id: string) { return this.http.delete(`${BASE}/institutions/${id}`); }

    getCampuses(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/campuses`); }
    saveCampus(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/campuses/${d.id}`, d) : this.http.post(`${BASE}/campuses`, d); }
    deleteCampus(id: string) { return this.http.delete(`${BASE}/campuses/${id}`); }

    getDepartments(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/departments`); }
    saveDepartment(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/departments/${d.id}`, d) : this.http.post(`${BASE}/departments`, d); }
    deleteDepartment(id: string) { return this.http.delete(`${BASE}/departments/${id}`); }

    getPrograms(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/programs`); }
    saveProgram(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/programs/${d.id}`, d) : this.http.post(`${BASE}/programs`, d); }
    deleteProgram(id: string) { return this.http.delete(`${BASE}/programs/${id}`); }

    getAcademicYears(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/academic-years`); }
    saveAcademicYear(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/academic-years/${d.id}`, d) : this.http.post(`${BASE}/academic-years`, d); }
    deleteAcademicYear(id: string) { return this.http.delete(`${BASE}/academic-years/${id}`); }

    // ─── Seat Matrix ─────────────────────────────────────────
    getSeatMatrix(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/seat-matrix`); }
    getSeatMatrixStats(id: string): Observable<any> { return this.http.get(`${BASE}/seat-matrix/${id}/stats`); }
    saveSeatMatrix(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/seat-matrix/${d.id}`, d) : this.http.post(`${BASE}/seat-matrix`, d); }
    deleteSeatMatrix(id: string) { return this.http.delete(`${BASE}/seat-matrix/${id}`); }

    // ─── Applicants ──────────────────────────────────────────
    getApplicants(): Observable<any[]> { return this.http.get<any[]>(`${BASE}/applicants`); }
    getApplicant(id: string): Observable<any> { return this.http.get(`${BASE}/applicants/${id}`); }
    saveApplicant(d: any): Observable<any> { return d.id ? this.http.put(`${BASE}/applicants/${d.id}`, d) : this.http.post(`${BASE}/applicants`, d); }
    deleteApplicant(id: string) { return this.http.delete(`${BASE}/applicants/${id}`); }

    getDocuments(applicantId: string): Observable<any[]> { return this.http.get<any[]>(`${BASE}/applicants/${applicantId}/documents`); }
    saveDocument(applicantId: string, d: any): Observable<any> {
        return d.id
            ? this.http.put(`${BASE}/applicants/${applicantId}/documents/${d.id}`, d)
            : this.http.post(`${BASE}/applicants/${applicantId}/documents`, d);
    }
    deleteDocument(applicantId: string, docId: string) { return this.http.delete(`${BASE}/applicants/${applicantId}/documents/${docId}`); }

    // ─── Allocation ──────────────────────────────────────────
    allocateSeat(id: string): Observable<any> { return this.http.put(`${BASE}/allocation/${id}/allocate`, {}); }
    revokeSeat(id: string): Observable<any> { return this.http.put(`${BASE}/allocation/${id}/revoke`, {}); }

    // ─── Confirmation ────────────────────────────────────────
    confirmAdmission(id: string, d: any): Observable<any> { return this.http.put(`${BASE}/confirmation/${id}/confirm`, d); }
    updateFee(id: string, d: any): Observable<any> { return this.http.put(`${BASE}/confirmation/${id}/fee`, d); }

    // ─── Dashboard ───────────────────────────────────────────
    getDashboardStats(): Observable<any> { return this.http.get(`${BASE}/dashboard/stats`); }
}
