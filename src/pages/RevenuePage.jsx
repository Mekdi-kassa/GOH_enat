import React, { useState } from 'react';
import { Building2, Check, HeartHandshake, Landmark, ShieldCheck, TrendingUp } from 'lucide-react';
import { useApp } from '../core/appContext';

export default function RevenuePage() {
  const { tr, showToast } = useApp();
  const [annual, setAnnual] = useState(true);
  const [orgName, setOrgName] = useState('');
  const [orgEmail, setOrgEmail] = useState('');
  const [orgType, setOrgType] = useState('University / Campus');

  const handleInquiry = (e) => {
    e.preventDefault();
    if (!orgName.trim() || !orgEmail.trim()) {
      showToast('Please enter organization name and email');
      return;
    }
    showToast(`Institutional license inquiry received for ${orgName}!`);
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
              DO NO HARM • SUSTAINABLE B2B &amp; IMPACT MODEL
            </span>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800 }}>
              {tr('b2b_title')}
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: 15, color: 'var(--muted)', lineHeight: 1.55 }}>
              We never charge individual women for safety, health, or awareness tools. Goh sustains itself through{' '}
              <strong>B2B Institutional Licensing</strong> of our GBV prevention &amp; workplace/campus training curriculum,
              CSR/bank sponsorships, and vetted clinic &amp; legal partner referrals.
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
              Monthly
            </button>
            <button
              className={annual ? 'btn-orange' : 'btn-ghost-orange'}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => setAnnual(true)}
            >
              Annual (Save 20%)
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
              <span>FOR WOMEN (18–34)</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>$0 <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>/ forever</span></div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '8px 0 16px' }}>
              Every single feature for young women is free—aligned with Do No Harm &amp; Inclusion.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14 }}>
              <PlanItem text="Quick Exit & Calculator Disguise" />
              <PlanItem text="AI Tutor, Lessons & Story Map" />
              <PlanItem text="Check-in, Safety Plan & Helplines (7711 / 991)" />
              <PlanItem text="Period, Pregnancy & Postpartum Trackers" />
            </ul>
          </div>
          <span className="shape-pill" style={{ background: '#f0fdf4', color: '#166534', padding: '9px 14px', fontWeight: 800, fontSize: 13, textAlign: 'center' }}>
            Always 100% Free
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
                <span>ALLY INSTITUTIONAL</span>
              </div>
              <span className="shape-pill" style={{ background: 'var(--grad-orange)', color: '#fff', padding: '3px 10px', fontSize: 11, fontWeight: 800 }}>
                PRIMARY REVENUE
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>
              {annual ? '$399' : '$499'}{' '}
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>/ mo</span>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '8px 0 16px' }}>
              For universities, employers &amp; NGOs running GBV prevention and healthy-relationship workshops.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14 }}>
              <PlanItem text="Unlimited seats for interactive prevention modules" />
              <PlanItem text="Campus & workplace onboarding toolkits" />
              <PlanItem text="Anonymized cohort completion metrics" />
              <PlanItem text="Custom local helpline & USSD integration" />
            </ul>
          </div>
          <a href="#b2b-form" className="btn-orange" style={{ textDecoration: 'none' }}>
            Request Institutional License
          </a>
        </div>

        {/* Pillar 3: CSR & Ethical Partner Ecosystem */}
        <div className="orange-card shape-squircle" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange-700)', fontWeight: 800, marginBottom: 8 }}>
              <Landmark size={20} />
              <span>CSR &amp; IMPACT PARTNERS</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>Custom Grants &amp; Referrals</div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '8px 0 16px' }}>
              Co-funded by banks, development partners, and verified service providers—zero user data sold.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14 }}>
              <PlanItem text="Financial-literacy modules sponsored by partner banks" />
              <PlanItem text="Verified OB/GYN & tele-counselling referrals" />
              <PlanItem text="Donor & NGO impact reporting (aggregated only)" />
            </ul>
          </div>
          <a href="#b2b-form" className="btn-outline-orange" style={{ textDecoration: 'none' }}>
            Partner With Goh
          </a>
        </div>
      </div>

      {/* B2B Inquiry Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <div className="orange-card shape-chamfer" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <HeartHandshake size={22} color="var(--orange-600)" />
            <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>Why B2B + CSR Works</h3>
          </div>
          <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
            By licensing our gamified prevention tools to universities, employers, and NGOs, we keep every safety,
            health, and AI support feature 100% free for young women across Ethiopia—including over offline channels and
            USSD <code>*123#</code>.
          </p>
        </div>

        <form id="b2b-form" onSubmit={handleInquiry} className="orange-card shape-squircle" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>License Goh for Your Organization</h3>
          <input
            className="input-orange"
            placeholder="University, NGO, Bank, or Company Name"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />
          <input
            type="email"
            className="input-orange"
            placeholder="Work Email"
            value={orgEmail}
            onChange={(e) => setOrgEmail(e.target.value)}
          />
          <select className="input-orange" value={orgType} onChange={(e) => setOrgType(e.target.value)}>
            <option>University / Campus</option>
            <option>NGO / Community Program</option>
            <option>Corporate Employer</option>
            <option>Bank / CSR Sponsor</option>
          </select>
          <button type="submit" className="btn-orange">
            Request License Quote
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
