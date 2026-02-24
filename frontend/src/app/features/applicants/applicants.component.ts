import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
    selector: 'app-applicants',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
<div class="page-header">
  <div class="page-header-left">
    <div class="breadcrumb">🏠 Home <span>›</span> Applicants</div>
    <h1>Applicants</h1>
    <p>Manage applicant records, documents, and details</p>
  </div>
  <button class="btn btn-primary" (click)="openForm()">+ New Applicant</button>
</div>

<!-- Filters -->
<div style="display:flex;gap:10px;margin-bottom:16px">
  <input style="flex:1;max-width:280px" type="text" [(ngModel)]="searchTerm" (input)="filter()" placeholder="🔍 Search by name, email...">
  <select [(ngModel)]="filterStatus" (change)="filter()">
    <option value="">All Statuses</option>
    <option value="pending">Pending</option>
    <option value="allocated">Allocated</option>
    <option value="confirmed">Confirmed</option>
  </select>
  <select [(ngModel)]="filterProgram" (change)="filter()">
    <option value="">All Programs</option>
    @for (p of programs; track p.id) { <option [value]="p.id">{{p.code}}</option> }
  </select>
</div>

<div class="card">
  <div class="table-wrapper">
    @if (filtered.length === 0) {
      <div class="empty-state"><div class="empty-icon">👥</div><h3>No applicants found</h3></div>
    } @else {
      <table>
        <thead><tr><th>Applicant</th><th>Program</th><th>Quota</th><th>Rank/Score</th><th>Status</th><th>Admission No.</th><th>Actions</th></tr></thead>
        <tbody>
          @for (a of filtered; track a.id) {
            <tr>
              <td>
                <strong>{{a.first_name}} {{a.last_name}}</strong><br>
                <small class="text-muted">{{a.email}} · {{a.phone}}</small>
              </td>
              <td>{{a.program_code || '—'}}</td>
              <td><span class="badge badge-info">{{a.quota_type || '—'}}</span></td>
              <td>{{a.rank_score || '—'}}</td>
              <td>
                <span class="badge"
                  [class.badge-muted]="a.allocation_status==='pending'"
                  [class.badge-primary]="a.allocation_status==='allocated' && !a.admission_number"
                  [class.badge-success]="!!a.admission_number">
                  {{a.admission_number ? 'Confirmed' : a.allocation_status}}
                </span>
              </td>
              <td>
                @if (a.admission_number) {
                  <code style="font-size:10px;color:var(--success)">{{a.admission_number}}</code>
                } @else { — }
              </td>
              <td>
                <div class="gap-10">
                  <button class="btn btn-ghost btn-sm" (click)="openForm(a)">Edit</button>
                  <button class="btn btn-ghost btn-sm" (click)="openDocs(a)">📋 Docs</button>
                  <button class="btn btn-ghost btn-sm text-danger" (click)="remove(a.id)">Delete</button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  </div>
</div>

<!-- Applicant Form Modal -->
@if (showModal) {
  <div class="modal-overlay" (click)="closeModal()">
    <div class="modal modal-lg" (click)="$event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title"><span class="modal-icon">👤</span> {{editing?.id ? 'Edit Applicant' : 'New Applicant'}}</div>
        <button class="btn-icon" (click)="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="form-group"><label>First Name *</label><input [(ngModel)]="editing.first_name" placeholder="First name"></div>
          <div class="form-group"><label>Last Name *</label><input [(ngModel)]="editing.last_name" placeholder="Last name"></div>
          <div class="form-group"><label>Email</label><input type="email" [(ngModel)]="editing.email"></div>
          <div class="form-group"><label>Phone</label><input [(ngModel)]="editing.phone"></div>
          <div class="form-group"><label>Date of Birth</label><input type="date" [(ngModel)]="editing.dob"></div>
          <div class="form-group"><label>Gender</label>
            <select [(ngModel)]="editing.gender">
              <option value="">— Select —</option>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div class="form-group"><label>Category</label>
            <select [(ngModel)]="editing.category">
              <option>GEN</option><option>OBC</option><option>SC</option><option>ST</option><option>EWS</option>
            </select>
          </div>
          <div class="form-group"><label>Program</label>
            <select [(ngModel)]="editing.program_id">
              <option value="">— Select —</option>
              @for (p of programs; track p.id) { <option [value]="p.id">{{p.name}}</option> }
            </select>
          </div>
          <div class="form-group"><label>Academic Year</label>
            <select [(ngModel)]="editing.academic_year_id">
              <option value="">— Select —</option>
              @for (ay of academicYears; track ay.id) { <option [value]="ay.id">{{ay.label}}</option> }
            </select>
          </div>
          <div class="form-group"><label>Quota Type</label>
            <select [(ngModel)]="editing.quota_type">
              <option value="">— Select —</option>
              <option>KCET</option><option>COMEDK</option><option>Management</option><option>Supernumerary</option><option>NRI</option>
            </select>
          </div>
          <div class="form-group"><label>Rank / Score</label><input [(ngModel)]="editing.rank_score" placeholder="e.g. 1250"></div>
          <div class="form-group full"><label>Address</label><input [(ngModel)]="editing.address"></div>
          <div class="form-group full"><label>Notes</label><textarea [(ngModel)]="editing.notes" rows="2"></textarea></div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
        <button class="btn btn-primary" (click)="save()">{{editing?.id ? 'Save Changes' : 'Create Applicant'}}</button>
      </div>
    </div>
  </div>
}

<!-- Documents Modal -->
@if (showDocsModal) {
  <div class="modal-overlay" (click)="closeDocsModal()">
    <div class="modal modal-lg" (click)="$event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title"><span class="modal-icon">📋</span> Documents — {{selectedApplicant?.first_name}} {{selectedApplicant?.last_name}}</div>
        <button class="btn-icon" (click)="closeDocsModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-grid" style="margin-bottom:16px">
          <div class="form-group"><label>Document Name</label><input [(ngModel)]="newDoc.name" placeholder="e.g. 10th Marksheet"></div>
          <div class="form-group"><label>Type</label>
            <select [(ngModel)]="newDoc.type">
              <option value="academic">Academic</option>
              <option value="entrance">Entrance Exam</option>
              <option value="identity">Identity</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group" style="justify-content:flex-end;align-self:flex-end">
            <button class="btn btn-primary" (click)="addDoc()">+ Add</button>
          </div>
        </div>
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Document</th><th>Type</th><th>Status</th><th>Remarks</th><th>Actions</th></tr></thead>
            <tbody>
              @for (d of docs; track d.id) {
                <tr>
                  <td>{{d.name}}</td>
                  <td><span class="badge badge-muted">{{d.type}}</span></td>
                  <td>
                    <select class="badge" [style.background]="docBg(d.status)" [(ngModel)]="d.status" (change)="updateDoc(d)">
                      <option value="pending">Pending</option>
                      <option value="submitted">Submitted</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                  <td><input style="width:140px;padding:4px 8px;font-size:12px" [(ngModel)]="d.remarks" placeholder="Remarks" (blur)="updateDoc(d)"></td>
                  <td><button class="btn btn-ghost btn-sm text-danger" (click)="deleteDoc(d.id)">Remove</button></td>
                </tr>
              }
              @if (!docs.length) { <tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px">No documents uploaded</td></tr> }
            </tbody>
          </table>
        </div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" (click)="closeDocsModal()">Close</button></div>
    </div>
  </div>
}
  `,
})
export class ApplicantsComponent implements OnInit {
    api = inject(ApiService);
    toast = inject(ToastService);

    applicants: any[] = [];
    filtered: any[] = [];
    programs: any[] = [];
    academicYears: any[] = [];
    searchTerm = '';
    filterStatus = '';
    filterProgram = '';

    showModal = false;
    editing: any = {};
    showDocsModal = false;
    selectedApplicant: any = null;
    docs: any[] = [];
    newDoc: any = { name: '', type: 'academic' };

    ngOnInit() { this.load(); }

    load() {
        this.api.getApplicants().subscribe(d => { this.applicants = d; this.filter(); });
        this.api.getPrograms().subscribe(d => this.programs = d);
        this.api.getAcademicYears().subscribe(d => this.academicYears = d);
    }

    filter() {
        const s = this.searchTerm.toLowerCase();
        this.filtered = this.applicants.filter(a => {
            const matchSearch = !s || (`${a.first_name} ${a.last_name} ${a.email}`).toLowerCase().includes(s);
            const matchStatus = !this.filterStatus || (this.filterStatus === 'confirmed' ? !!a.admission_number : a.allocation_status === this.filterStatus && !a.admission_number);
            const matchProg = !this.filterProgram || a.program_id === this.filterProgram;
            return matchSearch && matchStatus && matchProg;
        });
    }

    openForm(a?: any) { this.editing = a ? { ...a } : { category: 'GEN' }; this.showModal = true; }
    closeModal() { this.showModal = false; this.editing = {}; }

    save() {
        this.api.saveApplicant(this.editing).subscribe({
            next: () => { this.toast.success('Saved!'); this.closeModal(); this.load(); },
            error: (e: any) => this.toast.error('Error', e.error?.error || 'Save failed'),
        });
    }

    remove(id: string) {
        if (!confirm('Delete this applicant?')) return;
        this.api.deleteApplicant(id).subscribe(() => { this.toast.success('Deleted'); this.load(); });
    }

    openDocs(a: any) {
        this.selectedApplicant = a;
        this.api.getDocuments(a.id).subscribe(d => this.docs = d);
        this.showDocsModal = true;
    }
    closeDocsModal() { this.showDocsModal = false; this.selectedApplicant = null; this.docs = []; }

    addDoc() {
        if (!this.newDoc.name.trim()) return;
        this.api.saveDocument(this.selectedApplicant.id, this.newDoc).subscribe(d => { this.docs.push(d); this.newDoc = { name: '', type: 'academic' }; });
    }
    updateDoc(d: any) {
        this.api.saveDocument(this.selectedApplicant.id, d).subscribe();
    }
    deleteDoc(docId: string) {
        this.api.deleteDocument(this.selectedApplicant.id, docId).subscribe(() => { this.docs = this.docs.filter(d => d.id !== docId); });
    }

    docBg(s: string) { return { verified: 'rgba(16,185,129,0.15)', rejected: 'rgba(239,68,68,0.15)', submitted: 'rgba(99,102,241,0.15)', pending: 'rgba(255,255,255,0.07)' }[s] || ''; }
}
