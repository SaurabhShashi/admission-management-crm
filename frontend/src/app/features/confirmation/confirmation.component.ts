import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
    selector: 'app-confirmation',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
<div class="page-header">
  <div class="page-header-left">
    <div class="breadcrumb">🏠 Home <span>›</span> Confirmation</div>
    <h1>Admission Confirmation</h1>
    <p>Record fee payment and generate admission numbers for allocated applicants</p>
  </div>
</div>

<!-- Stats Row -->
<div class="stat-grid" style="margin-bottom:20px">
  <div class="stat-card stat-primary">
    <div class="stat-icon">🔒</div>
    <div class="stat-value">{{allocated}}</div>
    <div class="stat-label">Allocated</div>
  </div>
  <div class="stat-card stat-warning">
    <div class="stat-icon">💳</div>
    <div class="stat-value">{{feePending}}</div>
    <div class="stat-label">Fee Pending</div>
  </div>
  <div class="stat-card stat-success">
    <div class="stat-icon">🎓</div>
    <div class="stat-value">{{confirmed}}</div>
    <div class="stat-label">Confirmed</div>
  </div>
</div>

<!-- Filter -->
<div style="display:flex;gap:10px;margin-bottom:16px">
  <input style="flex:1;max-width:260px" type="text" [(ngModel)]="searchTerm" (input)="filter()" placeholder="🔍 Search...">
  <select [(ngModel)]="filterTab" (change)="filter()">
    <option value="pending">Fee Pending</option>
    <option value="confirmed">Confirmed</option>
    <option value="all">All Allocated</option>
  </select>
</div>

<div class="card">
  <div class="table-wrapper">
    @if (filtered.length === 0) {
      <div class="empty-state"><div class="empty-icon">🎓</div><h3>No applicants here</h3></div>
    } @else {
      <table>
        <thead>
          <tr>
            <th>Applicant</th><th>Program</th><th>Quota</th><th>Fee Status</th><th>Admission Number</th><th>Confirmed On</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (a of filtered; track a.id) {
            <tr>
              <td><strong>{{a.first_name}} {{a.last_name}}</strong><br><small class="text-muted">{{a.email}}</small></td>
              <td>{{a.program_code || '—'}}</td>
              <td><span class="badge badge-info">{{a.quota_type}}</span></td>
              <td>
                <span class="badge"
                  [class.badge-warning]="a.fee_status === 'pending'"
                  [class.badge-success]="a.fee_status === 'paid'">
                  {{a.fee_status === 'paid' ? '✅ Paid' : '⏳ Pending'}}
                </span>
              </td>
              <td>
                @if (a.admission_number) {
                  <code style="font-size:11px;color:var(--success)">{{a.admission_number}}</code>
                } @else { — }
              </td>
              <td>{{a.confirmed_at ? (a.confirmed_at | date:'dd MMM yyyy') : '—'}}</td>
              <td>
                @if (!a.admission_number) {
                  <button class="btn btn-primary btn-sm" (click)="openConfirm(a)">💳 Confirm Admission</button>
                } @else {
                  <span class="badge badge-success">✅ Confirmed</span>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  </div>
</div>

<!-- Confirmation Modal -->
@if (showModal) {
  <div class="modal-overlay" (click)="closeModal()">
    <div class="modal" (click)="$event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title"><span class="modal-icon">💳</span> Confirm Admission</div>
        <button class="btn-icon" (click)="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="background:var(--surface2);padding:14px;border-radius:8px;margin-bottom:16px">
          <strong>{{selected?.first_name}} {{selected?.last_name}}</strong>
          <div class="text-muted" style="font-size:12px;margin-top:4px">
            {{selected?.program_name}} · {{selected?.quota_type}} · {{selected?.academic_year_label}}
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Fee Amount (₹) *</label>
            <input type="number" [(ngModel)]="feeData.fee_amount" placeholder="e.g. 150000">
          </div>
          <div class="form-group">
            <label>Receipt Number</label>
            <input [(ngModel)]="feeData.fee_receipt" placeholder="e.g. RCPT/2026/001">
          </div>
        </div>
        <p style="font-size:12px;color:var(--text-muted);margin-top:12px">
          ⚠️ This will generate an <strong>immutable admission number</strong> and mark the admission as confirmed.
        </p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
        <button class="btn btn-success" (click)="confirm()">🎓 Confirm & Generate No.</button>
      </div>
    </div>
  </div>
}
  `,
})
export class ConfirmationComponent implements OnInit {
    api = inject(ApiService);
    toast = inject(ToastService);

    applicants: any[] = [];
    filtered: any[] = [];
    searchTerm = '';
    filterTab = 'pending';

    showModal = false;
    selected: any = null;
    feeData = { fee_amount: null, fee_receipt: '' };

    get allocated() { return this.applicants.filter(a => a.allocation_status === 'allocated').length; }
    get feePending() { return this.applicants.filter(a => a.allocation_status === 'allocated' && !a.admission_number).length; }
    get confirmed() { return this.applicants.filter(a => !!a.admission_number).length; }

    ngOnInit() { this.load(); }

    load() {
        this.api.getApplicants().subscribe(d => {
            this.applicants = d.filter(a => a.allocation_status === 'allocated' || !!a.admission_number);
            this.filter();
        });
    }

    filter() {
        const s = this.searchTerm.toLowerCase();
        const base = this.applicants.filter(a =>
            !s || (`${a.first_name} ${a.last_name} ${a.email}`).toLowerCase().includes(s)
        );
        if (this.filterTab === 'pending') this.filtered = base.filter(a => !a.admission_number);
        else if (this.filterTab === 'confirmed') this.filtered = base.filter(a => !!a.admission_number);
        else this.filtered = base;
    }

    openConfirm(a: any) {
        this.selected = a;
        this.feeData = { fee_amount: null, fee_receipt: '' };
        this.showModal = true;
    }
    closeModal() { this.showModal = false; this.selected = null; }

    confirm() {
        if (!this.feeData.fee_amount) { this.toast.error('Required', 'Please enter the fee amount'); return; }
        this.api.confirmAdmission(this.selected.id, this.feeData).subscribe({
            next: (updated: any) => {
                this.toast.success('🎓 Admission Confirmed!', `Admission No: ${updated.admission_number}`);
                this.closeModal();
                this.load();
            },
            error: (e: any) => this.toast.error('Error', e.error?.error || 'Confirmation failed'),
        });
    }
}
