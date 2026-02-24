import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-seat-matrix',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="page-header">
  <div class="page-header-left">
    <div class="breadcrumb">🏠 Home <span>›</span> Seat Matrix</div>
    <h1>Seat Matrix</h1>
    <p>Configure intake and quota-wise seat distribution for each program</p>
  </div>
  <button class="btn btn-primary" (click)="openForm()">+ Configure Seats</button>
</div>

<div class="card">
  <div class="table-wrapper">
    @if (matrices.length === 0) {
      <div class="empty-state"><div class="empty-icon">🪑</div><h3>No seat matrix configured</h3><p>Click "+ Configure Seats" to begin.</p></div>
    } @else {
      <table>
        <thead><tr><th>Program</th><th>Academic Year</th><th>Intake</th><th>Supernumerary</th><th>Quotas</th><th>Allocated</th><th>Actions</th></tr></thead>
        <tbody>
          @for (m of matrices; track m.id) {
            <tr>
              <td><strong>{{m.program_name}}</strong><br><small class="text-muted">{{m.program_code}}</small></td>
              <td><span class="badge badge-info">{{m.academic_year_label}}</span></td>
              <td><strong>{{m.intake}}</strong></td>
              <td>{{m.supernumerary || 0}}</td>
              <td>
                @for (q of m.quotas; track q.name) {
                  <span class="badge badge-primary" style="margin:2px">{{q.name}}: {{q.seats}}</span>
                }
              </td>
              <td>
                @if (m.stats) {
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="progress-bar" style="width:80px">
                      <div class="progress-fill" [style.width]="pct(m.stats.totalAllocated, m.intake)+'%'"
                           [style.background]="pct(m.stats.totalAllocated,m.intake)>=90?'var(--danger)':pct(m.stats.totalAllocated,m.intake)>=70?'var(--warning)':'var(--success)'"></div>
                    </div>
                    <span>{{m.stats.totalAllocated}} / {{m.intake}}</span>
                  </div>
                }
              </td>
              <td>
                <div class="gap-10">
                  <button class="btn btn-ghost btn-sm" (click)="openForm(m)">Edit</button>
                  <button class="btn btn-ghost btn-sm text-danger" (click)="remove(m.id)">Delete</button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  </div>
</div>

@if (showModal) {
  <div class="modal-overlay" (click)="closeModal()">
    <div class="modal modal-lg" (click)="$event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title"><span class="modal-icon">🪑</span> {{editing?.id ? 'Edit' : 'New'}} Seat Matrix</div>
        <button class="btn-icon" (click)="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="form-group">
            <label>Program *</label>
            <select [(ngModel)]="editing.program_id">
              <option value="">— Select —</option>
              @for (p of programs; track p.id) { <option [value]="p.id">{{p.name}}</option> }
            </select>
          </div>
          <div class="form-group">
            <label>Academic Year *</label>
            <select [(ngModel)]="editing.academic_year_id">
              <option value="">— Select —</option>
              @for (ay of academicYears; track ay.id) { <option [value]="ay.id">{{ay.label}}</option> }
            </select>
          </div>
          <div class="form-group">
            <label>Total Intake *</label>
            <input type="number" [(ngModel)]="editing.intake" min="0">
          </div>
          <div class="form-group">
            <label>Supernumerary</label>
            <input type="number" [(ngModel)]="editing.supernumerary" min="0">
          </div>
        </div>

        <!-- Quotas -->
        <div class="mt-4">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
            <strong>Quota Distribution</strong>
            <button class="btn btn-ghost btn-sm" (click)="addQuota()">+ Add Quota</button>
          </div>
          @for (q of editing.quotas || []; track i; let i = $index) {
            <div class="form-grid" style="margin-bottom:10px;background:var(--surface2);padding:12px;border-radius:8px;border:1px solid var(--border)">
              <div class="form-group">
                <label>Quota Name</label>
                <input [(ngModel)]="editing.quotas[i].name" placeholder="e.g. KCET">
              </div>
              <div class="form-group">
                <label>Seats</label>
                <input type="number" [(ngModel)]="editing.quotas[i].seats" min="0">
              </div>
              <div class="form-group" style="justify-content:flex-end;align-self:flex-end">
                <button class="btn btn-ghost btn-sm text-danger" (click)="removeQuota(i)">Remove</button>
              </div>
            </div>
          }
          @if (!editing.quotas?.length) {
            <p class="text-muted" style="font-size:12px;padding:12px">No quotas added. Click "+ Add Quota" to define seat distribution.</p>
          }
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
        <button class="btn btn-primary" (click)="save()">{{editing?.id ? 'Save Changes' : 'Create Matrix'}}</button>
      </div>
    </div>
  </div>
}
  `,
})
export class SeatMatrixComponent implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);

  matrices: any[] = [];
  programs: any[] = [];
  academicYears: any[] = [];
  showModal = false;
  editing: any = {};

  ngOnInit() { this.load(); }

  load() {
    this.api.getSeatMatrix().subscribe(ms => {
      this.matrices = ms;
      ms.forEach(m => {
        this.api.getSeatMatrixStats(m.id).subscribe(s => m.stats = s);
      });
    });
    this.api.getPrograms().subscribe(d => this.programs = d);
    this.api.getAcademicYears().subscribe(d => this.academicYears = d);
  }

  pct(a: number, b: number) { return b > 0 ? Math.round((a / b) * 100) : 0; }

  openForm(m?: any) {
    this.editing = m ? { ...m, quotas: m.quotas ? m.quotas.map((q: any) => ({ ...q })) : [] } : { intake: 60, supernumerary: 0, quotas: [] };
    this.showModal = true;
  }
  closeModal() { this.showModal = false; this.editing = {}; }

  addQuota() { this.editing.quotas = [...(this.editing.quotas || []), { name: '', seats: 0 }]; }
  removeQuota(i: number) { this.editing.quotas.splice(i, 1); }

  save() {
    this.api.saveSeatMatrix(this.editing).subscribe({
      next: () => { this.toast.success('Saved!'); this.closeModal(); this.load(); },
      error: (e: any) => this.toast.error('Error', e.error?.error || 'Save failed'),
    });
  }

  remove(id: string) {
    if (!confirm('Delete this seat matrix?')) return;
    this.api.deleteSeatMatrix(id).subscribe(() => { this.toast.success('Deleted'); this.load(); });
  }
}
