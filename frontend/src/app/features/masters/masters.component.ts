import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

type Tab = 'institutions' | 'campuses' | 'departments' | 'programs' | 'academic-years';

@Component({
    selector: 'app-masters',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
<div class="page-header">
  <div class="page-header-left">
    <div class="breadcrumb">🏠 Home <span>›</span> Master Setup</div>
    <h1>Master Setup</h1>
    <p>Configure institutions, campuses, departments, programs and academic years</p>
  </div>
  <button class="btn btn-primary" (click)="openForm()">+ Add {{tabLabel}}</button>
</div>

<div class="tabs">
  @for (t of tabs; track t.id) {
    <button class="tab-btn" [class.active]="activeTab === t.id" (click)="switchTab(t.id)">{{t.icon}} {{t.label}}</button>
  }
</div>

<!-- List Table -->
<div class="card">
  <div class="table-wrapper">
    @if (rows.length === 0) {
      <div class="empty-state"><div class="empty-icon">📭</div><h3>No {{tabLabel}} found</h3><p>Click "+ Add" to create one.</p></div>
    } @else {
      <table>
        <thead>
          <tr>
            @for (col of columns; track col.key) { <th>{{col.label}}</th> }
            <th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.id) {
            <tr>
              @for (col of columns; track col.key) { <td>{{row[col.key] || '—'}}</td> }
              <td><span class="badge" [class.badge-success]="row.status==='active'" [class.badge-muted]="row.status!=='active'">{{row.status || '—'}}</span></td>
              <td>
                <div class="gap-10">
                  <button class="btn btn-ghost btn-sm" (click)="openForm(row)">Edit</button>
                  <button class="btn btn-ghost btn-sm text-danger" (click)="remove(row.id)">Delete</button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  </div>
</div>

<!-- Modal Form -->
@if (showModal) {
  <div class="modal-overlay" (click)="closeModal()">
    <div class="modal" (click)="$event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title"><span class="modal-icon">{{editing?.id ? '✏️' : '➕'}}</span> {{editing?.id ? 'Edit' : 'Add'}} {{tabLabel}}</div>
        <button class="btn-icon" (click)="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-grid">
          @for (f of formFields; track f.key) {
            <div class="form-group" [class.full]="f.full">
              <label>{{f.label}}</label>
              @if (f.type === 'select') {
                <select [(ngModel)]="editing[f.key]">
                  <option value="">— Select —</option>
                  @for (o of f.options || []; track o.value) {
                    <option [value]="o.value">{{o.label}}</option>
                  }
                </select>
              } @else {
                <input [type]="f.type || 'text'" [(ngModel)]="editing[f.key]" [placeholder]="f.placeholder || ''">
              }
            </div>
          }
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
        <button class="btn btn-primary" (click)="save()">{{editing?.id ? 'Save Changes' : 'Create'}}</button>
      </div>
    </div>
  </div>
}
  `,
})
export class MastersComponent implements OnInit {
    api = inject(ApiService);
    toast = inject(ToastService);

    activeTab: Tab = 'institutions';
    rows: any[] = [];
    institutions: any[] = [];
    campuses: any[] = [];
    departments: any[] = [];

    showModal = false;
    editing: any = {};

    tabs = [
        { id: 'institutions', label: 'Institutions', icon: '🏛️' },
        { id: 'campuses', label: 'Campuses', icon: '🏫' },
        { id: 'departments', label: 'Departments', icon: '🧪' },
        { id: 'programs', label: 'Programs', icon: '📚' },
        { id: 'academic-years', label: 'Academic Years', icon: '📅' },
    ] as const;

    get tabLabel() { return this.tabs.find(t => t.id === this.activeTab)?.label || ''; }

    get columns() {
        const map: Record<Tab, { key: string; label: string }[]> = {
            'institutions': [{ key: 'name', label: 'Name' }, { key: 'code', label: 'Code' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }],
            'campuses': [{ key: 'name', label: 'Name' }, { key: 'code', label: 'Code' }, { key: 'institution_name', label: 'Institution' }],
            'departments': [{ key: 'name', label: 'Name' }, { key: 'code', label: 'Code' }, { key: 'hod_name', label: 'HoD' }, { key: 'campus_name', label: 'Campus' }],
            'programs': [{ key: 'name', label: 'Name' }, { key: 'code', label: 'Code' }, { key: 'course_type', label: 'Type' }, { key: 'duration', label: 'Duration' }, { key: 'department_name', label: 'Department' }],
            'academic-years': [{ key: 'label', label: 'Label' }, { key: 'start_year', label: 'Start' }, { key: 'end_year', label: 'End' }],
        };
        return map[this.activeTab];
    }

    get formFields() {
        const map: Record<Tab, any[]> = {
            'institutions': [
                { key: 'name', label: 'Institution Name', placeholder: 'e.g. VIT Bangalore' },
                { key: 'code', label: 'Code', placeholder: 'e.g. VIT' },
                { key: 'email', label: 'Email', type: 'email' },
                { key: 'phone', label: 'Phone' },
                { key: 'address', label: 'Address', full: true },
                { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
            ],
            'campuses': [
                { key: 'name', label: 'Campus Name' },
                { key: 'code', label: 'Code' },
                { key: 'institution_id', label: 'Institution', type: 'select', options: this.institutions.map(i => ({ value: i.id, label: i.name })) },
                { key: 'address', label: 'Address', full: true },
                { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
            ],
            'departments': [
                { key: 'name', label: 'Department Name' },
                { key: 'code', label: 'Code' },
                { key: 'campus_id', label: 'Campus', type: 'select', options: this.campuses.map(c => ({ value: c.id, label: c.name })) },
                { key: 'hod_name', label: 'HoD Name' },
                { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
            ],
            'programs': [
                { key: 'name', label: 'Program Name' },
                { key: 'code', label: 'Code' },
                { key: 'department_id', label: 'Department', type: 'select', options: this.departments.map(d => ({ value: d.id, label: d.name })) },
                { key: 'course_type', label: 'Course Type', type: 'select', options: [{ value: 'UG', label: 'UG' }, { value: 'PG', label: 'PG' }, { value: 'PhD', label: 'PhD' }] },
                { key: 'entry_type', label: 'Entry Type', type: 'select', options: [{ value: 'Regular', label: 'Regular' }, { value: 'Lateral', label: 'Lateral' }] },
                { key: 'duration', label: 'Duration (years)', type: 'number' },
                { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
            ],
            'academic-years': [
                { key: 'label', label: 'Label', placeholder: 'e.g. 2026-27' },
                { key: 'start_year', label: 'Start Year', type: 'number' },
                { key: 'end_year', label: 'End Year', type: 'number' },
                { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
            ],
        };
        return map[this.activeTab];
    }

    ngOnInit() { this.loadAll(); }

    loadAll() {
        this.api.getInstitutions().subscribe(d => this.institutions = d);
        this.api.getCampuses().subscribe(d => this.campuses = d);
        this.api.getDepartments().subscribe(d => this.departments = d);
        this.switchTab(this.activeTab);
    }

    switchTab(tab: Tab) {
        this.activeTab = tab as Tab;
        const loaders: Record<Tab, any> = {
            'institutions': this.api.getInstitutions(),
            'campuses': this.api.getCampuses(),
            'departments': this.api.getDepartments(),
            'programs': this.api.getPrograms(),
            'academic-years': this.api.getAcademicYears(),
        };
        loaders[this.activeTab].subscribe((d: any[]) => this.rows = d);
    }

    openForm(row?: any) { this.editing = row ? { ...row } : { status: 'active' }; this.showModal = true; }
    closeModal() { this.showModal = false; this.editing = {}; }

    save() {
        const savers: Record<Tab, any> = {
            'institutions': this.api.saveInstitution(this.editing),
            'campuses': this.api.saveCampus(this.editing),
            'departments': this.api.saveDepartment(this.editing),
            'programs': this.api.saveProgram(this.editing),
            'academic-years': this.api.saveAcademicYear(this.editing),
        };
        savers[this.activeTab].subscribe({
            next: () => { this.toast.success('Saved!', `${this.tabLabel} saved successfully`); this.closeModal(); this.switchTab(this.activeTab); this.loadAll(); },
            error: (e: any) => this.toast.error('Error', e.error?.error || 'Save failed'),
        });
    }

    remove(id: string) {
        if (!confirm('Are you sure?')) return;
        const deleters: Record<Tab, any> = {
            'institutions': this.api.deleteInstitution(id),
            'campuses': this.api.deleteCampus(id),
            'departments': this.api.deleteDepartment(id),
            'programs': this.api.deleteProgram(id),
            'academic-years': this.api.deleteAcademicYear(id),
        };
        deleters[this.activeTab].subscribe(() => { this.toast.success('Deleted'); this.switchTab(this.activeTab); });
    }
}
