import React, { useState } from 'react';
import { Building2, Check, HeartHandshake, Landmark, ShieldCheck, TrendingUp } from 'lucide-react';
import { useApp } from '../core/appContext';

export default function RevenuePage() {
  const { tr, showToast } = useApp();
  const [annual, setAnnual] = useState(true);
  const [orgName, setOrgName] = useState('');
  const [orgEmail, setOrgEmail] = useState('');
  const [orgType, setOrgType] = useState('uni');

  const handleInquiry = (e) => {
    e.preventDefault();
    if (!orgName.trim() || !orgEmail.trim()) {
      showToast(tr('rv_toast_missing'));
      return;
    }
    showToast(tr('rv_toast_ok', { name: orgName }));
    setOrgName('');
    setOrgEmail('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header */}
      <div className="orange-card shape-wave-card" style={{ padding: 28, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ maxWidth: 660 }}>
            <span
              className="shape-pill"
              style={{
                background: 'var(--grad-orange)',
                color: '#fff',
                padding: '5px 12px',
                fontSize: 11.5,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 8,
              }}
            >
              <TrendingUp size={14} />
              {tr('rv_badge')}
            </span>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800 }}>
              {tr('b2b_title')}
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: 15, color: 'var(--muted)', lineHeight: 1.55 }}>
              {tr('rv_intro')}
            </p>
          </div>

          <div
            className="shape-pill"
            style={{
              background: '#fff',
              padding: 5,
              border: '1.5px solid var(--border)',
              display: 'inline-flex',
              gap: 4,
            }}
          >
            <button
              className={!annual ? 'btn-orange' : 'btn-ghost-orange'}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => setAnnual(false)}
            >
              {tr('rv_monthly')}
            </button>
            <button
              className={annual ? 'btn-orange' : 'btn-ghost-orange'}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => setAnnual(true)}
            >
              {tr('rv_annual')}
            </button>
          </div>
        </div>
      </div>

      {/* 3 Pillars (No B2C paywall!) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        {/* Pillar 1: 100% Free for Women */}
        <div className="orange-card shape-squircle" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange-700)', fontWeight: 800, marginBottom: 8 }}>
              <ShieldCheck size={20} />
              <span>{tr('rv_for_women')}</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>$0 <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>{tr('rv_forever')}</span></div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '8px 0 16px' }}>
              {tr('rv_free_desc')}
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14 }}>
              <PlanItem text={tr('rv_f1')} />
              <PlanItem text={tr('rv_f2')} />
              <PlanItem text={tr('rv_f3')} />
              <PlanItem text={tr('rv_f4')} />
            </ul>
          </div>
          <span className="shape-pill" style={{ background: '#f0fdf4', color: '#166534', padding: '9px 14px', fontWeight: 800, fontSize: 13, textAlign: 'center' }}>
            {tr('rv_always_free')}
          </span>
        </div>

        {/* Pillar 2: B2B Institutional Ally License */}
        <div
          className="orange-card shape-squircle"
          style={{
            padding: 24,
            border: '2.5px solid var(--orange-500)',
            background: 'linear-gradient(180deg, #fffaf5 0%, #fff1e3 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange-700)', fontWeight: 800 }}>
                <Building2 size={20} />
                <span>{tr('rv_ally')}</span>
              </div>
              <span className="shape-pill" style={{ background: 'var(--grad-orange)', color: '#fff', padding: '3px 10px', fontSize: 11, fontWeight: 800 }}>
                {tr('rv_primary')}
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>
              {annual ? '$399' : '$499'}{' '}
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>{tr('rv_per_month')}</span>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '8px 0 16px' }}>
              {tr('rv_ally_desc')}
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14 }}>
              <PlanItem text={tr('rv_a1')} />
              <PlanItem text={tr('rv_a2')} />
              <PlanItem text={tr('rv_a3')} />
              <PlanItem text={tr('rv_a4')} />
            </ul>
          </div>
          <a href="#b2b-form" className="btn-orange" style={{ textDecoration: 'none' }}>
            {tr('rv_request_license')}
          </a>
        </div>

        {/* Pillar 3: CSR & Ethical Partner Ecosystem */}
        <div className="orange-card shape-squircle" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange-700)', fontWeight: 800, marginBottom: 8 }}>
              <Landmark size={20} />
              <span>{tr('rv_csr')}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{tr('rv_grants')}</div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '8px 0 16px' }}>
              {tr('rv_csr_desc')}
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14 }}>
              <PlanItem text={tr('rv_c1')} />
              <PlanItem text={tr('rv_c2')} />
              <PlanItem text={tr('rv_c3')} />
            </ul>
          </div>
          <a href="#b2b-form" className="btn-outline-orange" style={{ textDecoration: 'none' }}>
            {tr('rv_partner')}
          </a>
        </div>
      </div>

      {/* B2B Inquiry Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <div className="orange-card shape-chamfer" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <HeartHandshake size={22} color="var(--orange-600)" />
            <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{tr('rv_why_title')}</h3>
          </div>
          <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
            {tr('rv_why_body')}
          </p>
        </div>

        <form id="b2b-form" onSubmit={handleInquiry} className="orange-card shape-squircle" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{tr('rv_form_title')}</h3>
          <input
            className="input-orange"
            placeholder={tr('rv_ph_org')}
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />
          <input
            type="email"
            className="input-orange"
            placeholder={tr('rv_ph_email')}
            value={orgEmail}
            onChange={(e) => setOrgEmail(e.target.value)}
          />
          <select className="input-orange" value={orgType} onChange={(e) => setOrgType(e.target.value)}>
            <option value="uni">{tr('rv_t_uni')}</option>
            <option value="ngo">{tr('rv_t_ngo')}</option>
            <option value="corp">{tr('rv_t_corp')}</option>
            <option value="bank">{tr('rv_t_bank')}</option>
          </select>
          <button type="submit" className="btn-orange">
            {tr('rv_quote')}
          </button>
        </form>
      </div>
    </div>
  );
}

function PlanItem({ text }) {
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Check size={16} color="var(--orange-600)" style={{ flexShrink: 0 }} />
      <span>{text}</span>
    </li>
  );
}
