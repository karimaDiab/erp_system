import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, type IconName } from '@/components/Icon';
import './SignIn.css';

const highlights: { icon: IconName; title: string; sub: string }[] = [
  { icon: 'money', title: 'Finance', sub: 'Invoices, ledger, banks and ETA e-invoicing' },
  { icon: 'people', title: 'Human Resources', sub: 'Staff, attendance, leave and payroll' },
  { icon: 'box', title: 'Inventory', sub: 'Items, warehouses and stock movements' },
];

export default function SignIn() {
  const navigate = useNavigate();
  const [lang, setLang] = useState<'en' | 'ar'>('en');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    navigate('/');
  }

  return (
    <div className="signin">
      <div className="signin__hero">
        <svg aria-hidden="true" width="520" height="520" viewBox="0 0 520 520" className="signin__rings">
          <circle cx="260" cy="260" r="250" fill="none" stroke="#8F7FD6" strokeOpacity=".35" />
          <circle cx="260" cy="260" r="180" fill="none" stroke="#8F7FD6" strokeOpacity=".3" />
          <circle cx="260" cy="260" r="110" fill="none" stroke="#8F7FD6" strokeOpacity=".25" />
        </svg>
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand__mark signin__mark">E</span>
          <span className="brand__name" style={{ fontSize: 19 }}>
            ERP Suite
          </span>
        </div>

        <div className="signin__pitch">
          <span className="signin__eyebrow">Phase 1 · Foundation &amp; Core</span>
          <h1>
            One place to run
            <br />
            your money, people
            <br />
            and stock.
          </h1>
          <p>Phase 1 brings Finance, Human Resources and Inventory onto one system, with shared master data and role-based access.</p>
          <div className="signin__features">
            {highlights.map((h) => (
              <div className="signin__feature" key={h.title}>
                <span className="signin__feature-icon">
                  <Icon name={h.icon} size={20} />
                </span>
                <div className="two-line">
                  <span className="signin__feature-title">{h.title}</span>
                  <span className="signin__feature-sub">{h.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="signin__copy">© 2026 ERP Suite · Cairo, Egypt</div>
      </div>

      <div className="signin__panel">
        <div className="signin__lang" role="group" aria-label="Language">
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
            EN
          </button>
          <button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')} lang="ar">
            عربي
          </button>
        </div>

        <div className="signin__center">
          <form className="signin__card" onSubmit={onSubmit}>
            <div>
              <h2>Welcome back</h2>
              <p className="muted">Sign in with your work account to continue.</p>
            </div>
            <label className="field">
              Work email
              <input type="email" placeholder="you@company.eg" autoComplete="username" />
            </label>
            <label className="field">
              <span className="field__row">
                Password
                <a href="#">Forgot password?</a>
              </span>
              <input type="password" placeholder="••••••••" autoComplete="current-password" />
            </label>
            <label className="signin__remember">
              <input type="checkbox" />
              Keep me signed in on this device
            </label>
            <button type="submit" className="signin__submit">
              Sign in <Icon name="arrowRight" />
            </button>
            <div className="signin__or">
              <span />
              or
              <span />
            </div>
            <button type="button" className="btn btn--block" style={{ minHeight: 48, borderRadius: 12 }}>
              Sign in with company SSO
            </button>
            <p className="signin__request">
              New key user? <a href="#">Request access</a>
            </p>
          </form>
        </div>

        <div className="signin__foot">
          <span>Secured with 2-step verification</span>
          <span>·</span>
          <a href="#">Help centre</a>
        </div>
      </div>
    </div>
  );
}
