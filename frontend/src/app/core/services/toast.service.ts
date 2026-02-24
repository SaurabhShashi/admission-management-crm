import { Injectable } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';
export interface Toast { id: number; type: ToastType; title: string; message?: string; }

@Injectable({ providedIn: 'root' })
export class ToastService {
    toasts: Toast[] = [];
    private counter = 0;

    private show(type: ToastType, title: string, message?: string) {
        const id = ++this.counter;
        this.toasts.push({ id, type, title, message });
        setTimeout(() => this.dismiss(id), 3500);
    }

    dismiss(id: number) { this.toasts = this.toasts.filter(t => t.id !== id); }

    success(title: string, message?: string) { this.show('success', title, message); }
    error(title: string, message?: string) { this.show('error', title, message); }
    warning(title: string, message?: string) { this.show('warning', title, message); }
    info(title: string, message?: string) { this.show('info', title, message); }
}
