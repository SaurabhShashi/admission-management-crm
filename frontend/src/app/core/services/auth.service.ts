import { Injectable, signal } from '@angular/core';

export type Role = 'admin' | 'officer' | 'management';

export const ROLES: Record<Role, { label: string; avatar: string; pages: string[] }> = {
    admin: { label: 'Admin', avatar: 'AD', pages: ['dashboard', 'masters', 'seat-matrix', 'applicants', 'allocation', 'confirmation'] },
    officer: { label: 'Admission Officer', avatar: 'AO', pages: ['dashboard', 'applicants', 'allocation', 'confirmation'] },
    management: { label: 'Management', avatar: 'MG', pages: ['dashboard'] },
};

@Injectable({ providedIn: 'root' })
export class AuthService {
    private _role = signal<Role>((localStorage.getItem('adm_role') as Role) || 'admin');
    role = this._role.asReadonly();

    setRole(r: Role) {
        this._role.set(r);
        localStorage.setItem('adm_role', r);
    }

    canAccess(page: string): boolean {
        return ROLES[this._role()].pages.includes(page);
    }

    get info() { return ROLES[this._role()]; }
    get pages() { return ROLES[this._role()].pages; }
}
