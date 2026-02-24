import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { AuthService, ROLES, Role } from './core/services/auth.service';
import { ToastService } from './core/services/toast.service';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊', section: 'Main' },
  { id: 'masters', label: 'Master Setup', icon: '⚙️', section: 'Configuration' },
  { id: 'seat-matrix', label: 'Seat Matrix', icon: '🪑', section: 'Configuration' },
  { id: 'applicants', label: 'Applicants', icon: '👥', section: 'Operations' },
  { id: 'allocation', label: 'Seat Allocation', icon: '🔒', section: 'Operations' },
  { id: 'confirmation', label: 'Confirmation', icon: '🎓', section: 'Operations' },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
<div class="app-shell">
  <!-- Sidebar -->
  <aside class="sidebar">
    <div class="sidebar-logo">
      <div class="logo-icon">🎓</div>
      <h2>Admission CRM</h2>
      <span>Management System</span>
    </div>

    <div class="role-switcher">
      @for (r of roleKeys; track r) {
        <button class="role-btn" [class.active]="auth.role() === r" (click)="setRole(r)">{{roles[r].avatar}}</button>
      }
    </div>

    <nav style="flex:1;padding:10px 0;">
      @for (item of visibleNavItems(); track item.id) {
        @if (item.newSection) {
          <div class="nav-section">{{item.newSection}}</div>
        }
        <div class="nav-item" [class.active]="currentPage === item.id" (click)="navigate(item.id)">
          <span class="nav-icon">{{item.icon}}</span>
          {{item.label}}
        </div>
      }
    </nav>
  </aside>

  <!-- Main -->
  <div class="main-area">
    <header class="topbar">
      <div class="topbar-title">
        {{currentIcon}} {{currentLabel}} <span>· Admission Management System</span>
      </div>
      <div class="user-badge">
        <div class="user-avatar">{{auth.info.avatar}}</div>
        <div class="user-info">
          <div class="name">{{auth.info.label}}</div>
          <div class="role">Logged in</div>
        </div>
      </div>
    </header>

    <main class="page-content">
      <router-outlet />
    </main>
  </div>
</div>

<!-- Toast Container -->
<div class="toast-container">
  @for (t of toast.toasts; track t.id) {
    <div class="toast toast-{{t.type}}">
      <span class="toast-icon">{{toastIcon(t.type)}}</span>
      <div class="toast-content">
        <strong>{{t.title}}</strong>
        @if (t.message) { <span>{{t.message}}</span> }
      </div>
    </div>
  }
</div>
  `,
})
export class AppComponent {
  auth = inject(AuthService);
  toast = inject(ToastService);
  router = inject(Router);

  roles = ROLES;
  roleKeys: Role[] = ['admin', 'officer', 'management'];
  currentPage = 'dashboard';

  visibleNavItems = computed(() => {
    const pages = this.auth.pages;
    const result: any[] = [];
    let lastSection = '';
    NAV_ITEMS.forEach(item => {
      if (!pages.includes(item.id)) return;
      const entry: any = { ...item };
      if (item.section !== lastSection) { entry.newSection = item.section; lastSection = item.section; }
      result.push(entry);
    });
    return result;
  });

  get currentLabel() { return NAV_ITEMS.find(n => n.id === this.currentPage)?.label || ''; }
  get currentIcon() { return NAV_ITEMS.find(n => n.id === this.currentPage)?.icon || ''; }

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.currentPage = e.urlAfterRedirects.replace('/', '') || 'dashboard';
    });
  }

  navigate(page: string) {
    if (!this.auth.canAccess(page)) {
      this.toast.warning('Access Denied', `${this.auth.info.label} cannot access this page`);
      return;
    }
    this.router.navigate([page]);
  }

  setRole(r: Role) {
    this.auth.setRole(r);
    const pages = this.auth.pages;
    if (!pages.includes(this.currentPage)) this.router.navigate([pages[0]]);
    this.toast.info('Role Changed', `Now viewing as ${this.auth.info.label}`);
  }

  toastIcon(type: string) { return { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }[type] || '💬'; }
}
