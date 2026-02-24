import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
    selector: 'app-allocation',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
<div class="page-header">
  <div class="page-header-left">
    <div class="breadcrumb">🏠 Home <span>›</span> Seat Allocation</div>
    <h1>Seat Allocation</h1>
    <p>Allocate or revoke seats for registered applicants with quota enforcement</p>
  </div>
</div>

<!-- Filters -->
<div style="display:flex;gap:10px;margin-bottom:16px">
  <input style="flex:1;max-width:260px" type="text" [(ngModel)]="searchTerm" (input)="filter()" placeholder="🔍 Search applicant...">
  <select [(ngModel)]="filterStatus" (change)="filter()">
    <option value="">All Statuses</option>
    <option value="pending">Pending</option>
    <option value="allocated">Allocated</option>
  </select>
  <select [(ngModel)]="filterProgram" (change)="filter()">
    <option value="">All Programs</option>
    @for (p of programs; track p.id) { <option [value]="p.id">{{p.code}}</option> }
  </select>
  <select [(ngModel)]="filterQuota" (change)="filter()">
    <option value="">All Quotas</option>
    <option>KCET</option><option>COMEDK</option><option>Management</option><option>NRI</option><option>Supernumerary</option>
  </select>
</div>

<div class="card">
  <div class="table-wrapper">
    @if (filtered.length === 0) {
      <div class="empty-state"><div class="empty-icon">🔒</div><h3>No applicants found</h3></div>
    } @else {
      <table>
        <thead><tr><th>Applicant</th><th>Program</th><th>Quota</th><th>Rank</th><th>Category</th><th>Status</th><th>Allocated On</th><th>Actions</th></tr></thead>
        <tbody>
          @for (a of filtered; track a.id) {
            <tr>
              <td>
                <strong>{{a.first_name}} {{a.last_name}}</strong><br>
                <small class="text-muted">{{a.email}}</small>
              </td>
              <td>{{a.program_code || '—'}}</td>
              <td><span class="badge badge-info">{{a.quota_type || '—'}}</span></td>
              <td>{{a.rank_score || '—'}}</td>
              <td><span class="badge badge-muted">{{a.category}}</span></td>
              <td>
                <span class="badge"
                  [class.badge-muted]="a.allocation_status==='pending'"
                  [class.badge-success]="a.allocation_status==='allocated' && !!a.admission_number"
                  [class.badge-primary]="a.allocation_status==='allocated' && !a.admission_number">
                  {{a.admission_number ? 'Confirmed' : a.allocation_status}}
                </span>
              </td>
              <td>{{a.allocated_at ? (a.allocated_at | date:'dd MMM yyyy') : '—'}}</td>
              <td>
                <div class="gap-10">
                  @if (a.allocation_status === 'pending') {
                    <button class="btn btn-primary btn-sm" (click)="allocate(a)">Allocate</button>
                  }
                  @if (a.allocation_status === 'allocated' && !a.admission_number) {
                    <button class="btn btn-ghost btn-sm text-danger" (click)="revoke(a)">Revoke</button>
                  }
                  @if (a.admission_number) {
                    <span class="badge badge-success">Confirmed</span>
                  }
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  </div>
</div>

<!-- Stats cards -->
<div class="stat-grid" style="margin-top:20px">
  <div class="stat-card stat-primary">
    <div class="stat-icon">👥</div>
    <div class="stat-value">{{applicants.length}}</div>
    <div class="stat-label">Total Applicants</div>
  </div>
  <div class="stat-card">
    <div class="stat-icon">⏳</div>
    <div class="stat-value">{{pending}}</div>
    <div class="stat-label">Pending Allocation</div>
  </div>
  <div class="stat-card stat-success">
    <div class="stat-icon">🔒</div>
    <div class="stat-value">{{allocated}}</div>
    <div class="stat-label">Seats Allocated</div>
  </div>
  <div class="stat-card stat-accent">
    <div class="stat-icon">🎓</div>
    <div class="stat-value">{{confirmed}}</div>
    <div class="stat-label">Confirmed</div>
  </div>
</div>
  `,
})
export class AllocationComponent implements OnInit {
    api = inject(ApiService);
    toast = inject(ToastService);

    applicants: any[] = [];
    filtered: any[] = [];
    programs: any[] = [];
    searchTerm = '';
    filterStatus = '';
    filterProgram = '';
    filterQuota = '';

    get pending() { return this.applicants.filter(a => a.allocation_status === 'pending').length; }
    get allocated() { return this.applicants.filter(a => a.allocation_status === 'allocated').length; }
    get confirmed() { return this.applicants.filter(a => !!a.admission_number).length; }

    ngOnInit() { this.load(); }

    load() {
        this.api.getApplicants().subscribe(d => { this.applicants = d; this.filter(); });
        this.api.getPrograms().subscribe(d => this.programs = d);
    }

    filter() {
        const s = this.searchTerm.toLowerCase();
        this.filtered = this.applicants.filter(a => {
            const matchSearch = !s || (`${a.first_name} ${a.last_name} ${a.email}`).toLowerCase().includes(s);
            const matchStatus = !this.filterStatus || a.allocation_status === this.filterStatus;
            const matchProg = !this.filterProgram || a.program_id === this.filterProgram;
            const matchQuota = !this.filterQuota || a.quota_type === this.filterQuota;
            return matchSearch && matchStatus && matchProg && matchQuota;
        });
    }

    allocate(a: any) {
        this.api.allocateSeat(a.id).subscribe({
            next: (updated) => {
                this.toast.success('Seat Allocated', `${a.first_name} ${a.last_name} — ${a.quota_type}`);
                const idx = this.applicants.findIndex(x => x.id === a.id);
                if (idx >= 0) this.applicants[idx] = { ...this.applicants[idx], ...updated };
                this.filter();
            },
            error: (e: any) => this.toast.error('Allocation Failed', e.error?.error || 'Error'),
        });
    }

    revoke(a: any) {
        if (!confirm(`Revoke seat for ${a.first_name} ${a.last_name}?`)) return;
        this.api.revokeSeat(a.id).subscribe({
            next: (updated) => {
                this.toast.warning('Seat Revoked', `${a.first_name} ${a.last_name}`);
                const idx = this.applicants.findIndex(x => x.id === a.id);
                if (idx >= 0) this.applicants[idx] = { ...this.applicants[idx], ...updated };
                this.filter();
            },
            error: (e: any) => this.toast.error('Revoke Failed', e.error?.error || 'Error'),
        });
    }
}
