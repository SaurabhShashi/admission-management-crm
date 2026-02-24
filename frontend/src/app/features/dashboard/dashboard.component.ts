import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
<div class="page-header">
  <div class="page-header-left">
    <div class="breadcrumb">🏠 Home <span>›</span> Dashboard</div>
    <h1>Admission Dashboard</h1>
    <p>Real-time overview of admissions, seats, and pending actions · as of {{today}}</p>
  </div>
  <button class="btn btn-ghost btn-sm" (click)="load()">🔄 Refresh</button>
</div>

@if (stats) {
  <!-- KPI Row -->
  <div class="stat-grid">
    <div class="stat-card stat-primary">
      <div class="stat-icon">🎓</div>
      <div class="stat-value">{{stats.kpis.totalIntake}}</div>
      <div class="stat-label">Total Intake</div>
      <div class="stat-sub">{{stats.kpis.totalPrograms}} programs configured</div>
    </div>
    <div class="stat-card stat-success">
      <div class="stat-icon">✅</div>
      <div class="stat-value">{{stats.kpis.confirmed}}</div>
      <div class="stat-label">Confirmed Admissions</div>
      <div class="stat-sub">{{pct(stats.kpis.confirmed, stats.kpis.totalIntake)}}% of intake filled</div>
    </div>
    <div class="stat-card stat-accent">
      <div class="stat-icon">🔒</div>
      <div class="stat-value">{{stats.kpis.allocated - stats.kpis.confirmed}}</div>
      <div class="stat-label">Seats Allocated</div>
      <div class="stat-sub">Awaiting confirmation</div>
    </div>
    <div class="stat-card stat-warning">
      <div class="stat-icon">💳</div>
      <div class="stat-value">{{stats.kpis.feePending}}</div>
      <div class="stat-label">Fee Pending</div>
      <div class="stat-sub">Blocking confirmation</div>
    </div>
    <div class="stat-card stat-danger">
      <div class="stat-icon">📋</div>
      <div class="stat-value">{{stats.kpis.pendingDocs}}</div>
      <div class="stat-label">Docs Incomplete</div>
      <div class="stat-sub">Pending verification</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">👥</div>
      <div class="stat-value">{{stats.kpis.totalApplicants}}</div>
      <div class="stat-label">Total Applicants</div>
      <div class="stat-sub">{{stats.kpis.totalApplicants - stats.kpis.allocated}} not yet allocated</div>
    </div>
  </div>

  <!-- Charts Row -->
  <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:20px;margin-bottom:20px">
    <!-- Program seat filling -->
    <div class="card">
      <div class="card-header">
        <div class="card-title"><div class="icon">📊</div> Program-wise Seat Filling</div>
      </div>
      <div class="bar-chart">
        @for (m of stats.programStats; track m.id) {
          <div class="bar-item">
            <div class="bar-label">
              <span>{{m.program_code}} <span class="text-muted">({{m.academic_year_label}})</span></span>
              <span>{{m.allocated_count}} / {{m.intake}} <span class="text-muted">({{pct(m.allocated_count, m.intake)}}%)</span></span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" [style.width]="pct(m.allocated_count, m.intake) + '%'"></div>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Quota Summary -->
    <div class="card">
      <div class="card-header">
        <div class="card-title"><div class="icon">🎯</div> Quota Summary</div>
      </div>
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Quota</th><th>Seats</th><th>Filled</th><th>Remaining</th><th>Fill %</th></tr></thead>
          <tbody>
            @for (q of stats.quotaSummary; track q.name) {
              <tr>
                <td><span class="badge badge-primary">{{q.name}}</span></td>
                <td>{{q.total}}</td>
                <td>{{q.filled}}</td>
                <td [class.text-danger]="q.remaining === 0" [class.text-success]="q.remaining > 0">{{q.remaining}}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="progress-bar" style="flex:1;width:80px">
                      <div class="progress-fill" [style.width]="pct(q.filled,q.total)+'%'"
                           [style.background]="pct(q.filled,q.total) >= 90 ? 'var(--danger)' : pct(q.filled,q.total) >= 70 ? 'var(--warning)' : 'var(--success)'"></div>
                    </div>
                    <span class="text-muted">{{pct(q.filled,q.total)}}%</span>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- Bottom Tables -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
    <!-- Fee Pending -->
    <div class="card">
      <div class="card-header">
        <div class="card-title"><div class="icon">💳</div> Fee Pending</div>
        <span class="badge badge-warning">{{stats.feePendingList.length}}</span>
      </div>
      @if (stats.feePendingList.length === 0) {
        <div class="empty-state" style="padding:24px"><div class="empty-icon" style="font-size:32px">✅</div><p>All fees cleared!</p></div>
      } @else {
        <div class="table-wrapper" style="max-height:280px;overflow-y:auto">
          <table>
            <thead><tr><th>Applicant</th><th>Quota</th><th>Program</th><th>Action</th></tr></thead>
            <tbody>
              @for (a of stats.feePendingList; track a.id) {
                <tr>
                  <td><strong>{{a.first_name}} {{a.last_name}}</strong></td>
                  <td><span class="badge badge-info">{{a.quota_type}}</span></td>
                  <td>{{a.program_code}}</td>
                  <td><button class="btn btn-ghost btn-sm" (click)="router.navigate(['/confirmation'])">→ Confirm</button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Recent Confirmations -->
    <div class="card">
      <div class="card-header">
        <div class="card-title"><div class="icon">🎓</div> Recent Confirmations</div>
        <span class="badge badge-success">{{stats.recentConfirmed.length}}</span>
      </div>
      @if (stats.recentConfirmed.length === 0) {
        <div class="empty-state" style="padding:24px"><div class="empty-icon" style="font-size:32px">📭</div><p>No confirmations yet</p></div>
      } @else {
        <div class="table-wrapper" style="max-height:280px;overflow-y:auto">
          <table>
            <thead><tr><th>Applicant</th><th>Program</th><th>Admission No.</th></tr></thead>
            <tbody>
              @for (a of stats.recentConfirmed; track a.admission_number) {
                <tr>
                  <td><strong>{{a.first_name}} {{a.last_name}}</strong></td>
                  <td>{{a.program_code}}</td>
                  <td><code style="font-size:11px;color:var(--success)">{{a.admission_number}}</code></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  </div>
} @else {
  <div class="empty-state"><div class="empty-icon">⏳</div><h3>Loading dashboard...</h3></div>
}
  `,
})
export class DashboardComponent implements OnInit {
    api = inject(ApiService);
    router = inject(Router);
    stats: any = null;
    today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    ngOnInit() { this.load(); }
    load() { this.api.getDashboardStats().subscribe(s => this.stats = s); }
    pct(a: number, b: number) { return b > 0 ? Math.round((a / b) * 100) : 0; }
}
