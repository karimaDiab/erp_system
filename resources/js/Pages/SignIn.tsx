import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Icon, type IconName } from '@/components/Icon';
import { LanguageToggle } from '@/Layouts/AppLayout';
import { useI18n } from '@/lib/i18n';
import './SignIn.css';

const highlights: { icon: IconName; title: string; sub: string }[] = [
  { icon: 'money', title: 'Finance', sub: 'Invoices, ledger, banks and ETA e-invoicing' },
  { icon: 'people', title: 'Human Resources', sub: 'Staff, attendance, leave and payroll' },
  { icon: 'box', title: 'Inventory', sub: 'Items, warehouses and stock movements' },
];

export default function SignIn() {
  const { t } = useI18n();
  const form = useForm({ email: '', password: '', remember: false });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    form.post('/sign-in', { onFinish: () => form.reset('password') });
  }

  return (
    <div className="signin">
      <Head title={t('Sign in')} />
      <div className="signin__hero">
        <svg aria-hidden="true" width="520" height="520" viewBox="0 0 520 520" className="signin__rings">
          <circle cx="260" cy="260" r="250" fill="none" stroke="#8F7FD6" strokeOpacity=".35" />
          <circle cx="260" cy="260" r="180" fill="none" stroke="#8F7FD6" strokeOpacity=".3" />
          <circle cx="260" cy="260" r="110" fill="none" stroke="#8F7FD6" strokeOpacity=".25" />
        </svg>
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand__mark signin__mark">E</span>
          <span className="brand__name" style={{ fontSize: 19 }}>
            {t('ERP Suite')}
          </span>
        </div>

        <div className="signin__pitch">
          <span className="signin__eyebrow">{t('Phase 1 · Foundation & Core')}</span>
          <h1>
            {t('One place to run')}
            <br />
            {t('your money, people')}
            <br />
            {t('and stock.')}
          </h1>
          <p>{t('Phase 1 brings Finance, Human Resources and Inventory onto one system, with shared master data and role-based access.')}</p>
          <div className="signin__features">
            {highlights.map((h) => (
              <div className="signin__feature" key={h.title}>
                <span className="signin__feature-icon">
                  <Icon name={h.icon} size={20} />
                </span>
                <div className="two-line">
                  <span className="signin__feature-title">{t(h.title)}</span>
                  <span className="signin__feature-sub">{t(h.sub)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="signin__copy">{t('© 2026 ERP Suite · Cairo, Egypt')}</div>
      </div>

      <div className="signin__panel">
        <LanguageToggle className="signin__lang" />

        <div className="signin__center">
          <form className="signin__card" onSubmit={onSubmit} noValidate>
            <div>
              <h2>{t('Welcome back')}</h2>
              <p className="muted">{t('Sign in with your work account to continue.')}</p>
            </div>
            <label className="field">
              {t('Work email')}
              <input
                type="email"
                dir="ltr"
                placeholder="you@company.eg"
                autoComplete="username"
                value={form.data.email}
                onChange={(e) => form.setData('email', e.target.value)}
                aria-invalid={!!form.errors.email}
                required
              />
              {form.errors.email && (
                <span className="field__error" role="alert">
                  {form.errors.email}
                </span>
              )}
            </label>
            <label className="field">
              <span className="field__row">
                {t('Password')}
                <a href="#">{t('Forgot password?')}</a>
              </span>
              <input
                type="password"
                dir="ltr"
                placeholder="••••••••"
                autoComplete="current-password"
                value={form.data.password}
                onChange={(e) => form.setData('password', e.target.value)}
                aria-invalid={!!form.errors.password}
                required
              />
              {form.errors.password && (
                <span className="field__error" role="alert">
                  {form.errors.password}
                </span>
              )}
            </label>
            <label className="signin__remember">
              <input type="checkbox" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />
              {t('Keep me signed in on this device')}
            </label>
            <button type="submit" className="signin__submit" disabled={form.processing}>
              {t('Sign in')} <Icon name="arrowRight" />
            </button>
            <div className="signin__or">
              <span />
              {t('or')}
              <span />
            </div>
            <button type="button" className="btn btn--block" style={{ minHeight: 48, borderRadius: 12 }}>
              {t('Sign in with company SSO')}
            </button>
            <p className="signin__request">
              {t('New key user?')} <a href="#">{t('Request access')}</a>
            </p>
          </form>
        </div>

        <div className="signin__foot">
          <span>{t('Secured with 2-step verification')}</span>
          <span>·</span>
          <a href="#">{t('Help centre')}</a>
        </div>
      </div>
    </div>
  );
}

