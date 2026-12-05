import React, { useState, useEffect } from 'react';
import {
  Baby,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Droplets,
  HeartPulse,
  Moon,
  Plus,
  Square,
  Sun,
  Trash2,
} from 'lucide-react';
import { useApp } from '../core/appContext';

function HealthTabs({ active }) {
  const { tr, navigate } = useApp();
  const tabs = [
    { id: 'period', label: tr('period'), icon: Calendar },
    { id: 'pregnancy', label: tr('pregnancy'), icon: HeartPulse },
    { id: 'postpartum', label: tr('postpartum'), icon: Baby },
  ];
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
      {tabs.map((t) => {
        const Icon = t.icon;
        const isOn = active === t.id;
        return (
          <button
            key={t.id}
            onClick={() => navigate(t.id)}
            className={isOn ? 'btn-orange' : 'btn-outline-orange'}
            style={{ padding: '8px 16px', fontSize: 13.5 }}
          >
            <Icon size={15} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function HealthHomePage() {
  const { tr, navigate } = useApp();
  const cards = [
    {
      id: 'period',
      title: tr('period'),
      desc: 'Interactive cycle calendar, fertile window, phase insights, symptom & note logger.',
      icon: Calendar,
    },
    {
      id: 'pregnancy',
      title: tr('pregnancy'),
      desc: 'Week 1–40 tracker, baby size guide, fetal kick counter, checklist & appointments.',
      icon: HeartPulse,
    },
    {
      id: 'postpartum',
      title: tr('postpartum'),
      desc: 'Live sleep timer, feeding log (L/R/bottle), diaper tracker & recovery mood check-in.',
      icon: Baby,
    },
  ];

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 24, background: 'var(--grad-warm)' }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('health_title')}</h2>
        <p style={{ margin: '6px 0 0', fontSize: 14.5, color: 'var(--muted)' }}>
          Private reproductive &amp; maternal health tools for young women 18–34. All logs stay in session memory only.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              onClick={() => navigate(c.id)}
              className="orange-card shape-squircle"
              style={{
                padding: 22,
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                className="shape-blob-1"
                style={{
                  width: 48,
                  height: 48,
                  background: 'var(--grad-orange)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={22} />
              </div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--espresso)' }}>{c.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.5 }}>{c.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const SYMPTOMS = ['Cramps', 'Fatigue', 'Headache', 'Bloating', 'Mood swings', 'Backache', 'Spotting', 'Tender'];

function toIsoDate(d) {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const dy = String(d.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${dy}`;
}

export function PeriodTrackerPage() {
  const { tr, session, setSession, showToast } = useApp();
  const p = session.period;
  const todayIso = toIsoDate(new Date());
  const [selectedDay, setSelectedDay] = useState(todayIso);
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const lastStart = new Date(`${p.lastPeriodStart}T00:00:00`);
  const cycleLen = Math.max(20, Math.min(45, Number(p.cycleLength) || 28));
  const periodLen = Math.max(2, Math.min(10, Number(p.periodLength) || 5));

  const nextExpected = new Date(lastStart);
  nextExpected.setDate(nextExpected.getDate() + cycleLen);

  const today = new Date(`${todayIso}T00:00:00`);
  const daysSinceStart = Math.floor((today - lastStart) / 86400000);
  const cycleDay = ((daysSinceStart % cycleLen) + cycleLen) % cycleLen + 1;
  const daysLeft = Math.max(0, Math.ceil((nextExpected - today) / 86400000));

  const phaseInfo =
    cycleDay <= periodLen
      ? { name: 'Menstrual Phase', tip: 'Rest, stay hydrated, and use warmth for cramps.' }
      : cycleDay <= cycleLen - 16
        ? { name: 'Follicular Phase', tip: 'Energy often rises—great time for focus and movement.' }
        : cycleDay <= cycleLen - 12
          ? { name: 'Ovulation Window', tip: 'Peak fertile window; track any mild pelvic sensations.' }
          : { name: 'Luteal Phase', tip: 'Prioritize sleep, balanced meals, and gentle stress relief.' };

  const logPeriodStart = (isoDate) => {
    setSession((s) => ({
      ...s,
      period: {
        ...s.period,
        lastPeriodStart: isoDate,
        history: [
          { id: Date.now(), start: isoDate, cycleLength: cycleLen },
          ...(s.period.history || []).filter((h) => h.start !== isoDate),
        ].slice(0, 8),
      },
    }));
    showToast(`Period start logged for ${isoDate}`);
  };

  const toggleSymptom = (sym) => {
    setSession((s) => {
      const cur = s.period.symptoms[selectedDay] || [];
      const next = cur.includes(sym) ? cur.filter((x) => x !== sym) : [...cur, sym];
      return {
        ...s,
        period: {
          ...s.period,
          symptoms: { ...s.period.symptoms, [selectedDay]: next },
        },
      };
    });
  };

  // Build calendar cells
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const isPeriodDay = (iso) => {
    const d = new Date(`${iso}T00:00:00`);
    const diff = Math.floor((d - lastStart) / 86400000);
    if (diff < 0) return false;
    const mod = diff % cycleLen;
    return mod >= 0 && mod < periodLen;
  };

  const isFertileDay = (iso) => {
    const d = new Date(`${iso}T00:00:00`);
    const diff = Math.floor((d - lastStart) / 86400000);
    if (diff < 0) return false;
    const mod = diff % cycleLen;
    const ovDay = cycleLen - 14;
    return mod >= ovDay - 4 && mod <= ovDay + 1;
  };

  const daySymptoms = p.symptoms[selectedDay] || [];

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <HealthTabs active="period" />

      {/* Top Countdown Banner */}
      <div
        className="orange-card shape-wave-card"
        style={{
          padding: 24,
          background: 'var(--grad-orange)',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9, letterSpacing: '0.05em' }}>
            DAY {cycleDay} OF CYCLE • {phaseInfo.name.toUpperCase()}
          </div>
          <h2 style={{ margin: '4px 0', fontSize: 25, fontWeight: 800 }}>{tr('period')}</h2>
          <p style={{ margin: '0 0 12px', opacity: 0.94, fontSize: 14 }}>
            Next expected period: <strong>{toIsoDate(nextExpected)}</strong> • {phaseInfo.tip}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => logPeriodStart(todayIso)}
              className="shape-pill"
              style={{
                background: '#fff',
                color: 'var(--orange-700)',
                border: 'none',
                padding: '8px 14px',
                fontWeight: 800,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <Droplets size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Log Period Started Today
            </button>
            {selectedDay !== todayIso && (
              <button
                onClick={() => logPeriodStart(selectedDay)}
                className="shape-pill"
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.5)',
                  padding: '8px 14px',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                Set {selectedDay} as Start
              </button>
            )}
          </div>
        </div>

        <div
          className="shape-hex"
          style={{
            width: 98,
            height: 98,
            background: '#fff',
            color: 'var(--orange-700)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{daysLeft}</span>
          <span style={{ fontSize: 11, fontWeight: 700 }}>days left</span>
        </div>
      </div>

      {/* Calendar + Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {/* Monthly Calendar */}
        <div className="orange-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <button
              className="btn-ghost-orange"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </button>
            <strong style={{ fontSize: 16 }}>
              {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </strong>
            <button
              className="btn-ghost-orange"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: 11.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
            {Array.from({ length: firstWeekday }, (_, i) => (
              <div key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const iso = toIsoDate(new Date(year, month, day));
              const period = isPeriodDay(iso);
              const fertile = !period && isFertileDay(iso);
              const selected = selectedDay === iso;
              const hasLogs = (p.symptoms[iso]?.length || 0) > 0 || Boolean(p.notes[iso]);

              return (
                <button
                  key={iso}
                  onClick={() => setSelectedDay(iso)}
                  style={{
                    height: 38,
                    borderRadius: 12,
                    border: selected ? '2px solid var(--espresso)' : fertile ? '1.5px dashed var(--orange-400)' : '1px solid transparent',
                    background: period ? 'var(--orange-500)' : fertile ? 'var(--orange-100)' : iso === todayIso ? 'var(--orange-50)' : '#fff',
                    color: period ? '#fff' : 'var(--espresso)',
                    fontWeight: selected || iso === todayIso ? 800 : 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                >
                  {day}
                  {hasLogs && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 3,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: period ? '#fff' : 'var(--orange-600)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 14, marginTop: 12, fontSize: 11.5, color: 'var(--muted)', flexWrap: 'wrap' }}>
            <span>🟧 Period</span>
            <span>🟨 Fertile Window</span>
            <span>● Logged Day</span>
          </div>
        </div>

        {/* Settings + Symptoms for Selected Day */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="orange-card" style={{ padding: 18, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Cycle Length</label>
              <input
                type="number"
                min={20}
                max={45}
                className="input-orange"
                value={p.cycleLength}
                onChange={(e) => setSession((s) => ({ ...s, period: { ...s.period, cycleLength: Number(e.target.value) || 28 } }))}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Period Length</label>
              <input
                type="number"
                min={2}
                max={10}
                className="input-orange"
                value={p.periodLength}
                onChange={(e) => setSession((s) => ({ ...s, period: { ...s.period, periodLength: Number(e.target.value) || 5 } }))}
              />
            </div>
          </div>

          <div className="orange-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 800 }}>
              Logs for {selectedDay}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
              {SYMPTOMS.map((sym) => {
                const active = daySymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    className={active ? 'btn-orange' : 'btn-outline-orange'}
                    style={{ padding: '6px 12px', fontSize: 12.5 }}
                    onClick={() => toggleSymptom(sym)}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
            <textarea
              className="input-orange"
              rows={2}
              placeholder="Private note for this day..."
              value={p.notes[selectedDay] || ''}
              onChange={(e) =>
                setSession((s) => ({
                  ...s,
                  period: { ...s.period, notes: { ...s.period.notes, [selectedDay]: e.target.value } },
                }))
              }
            />
          </div>
        </div>
      </div>

      {p.history && p.history.length > 0 && (
        <div className="orange-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 800 }}>Logged Cycle History</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {p.history.map((h) => (
              <span key={h.id} className="shape-pill" style={{ background: 'var(--orange-50)', border: '1px solid var(--border)', padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>
                Started: {h.start} ({h.cycleLength}d cycle)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function babySizeForWeek(week) {
  if (week <= 6) return 'Sweet pea';
  if (week <= 10) return 'Strawberry';
  if (week <= 14) return 'Peach';
  if (week <= 18) return 'Bell pepper';
  if (week <= 22) return 'Papaya';
  if (week <= 26) return 'Ear of corn';
  if (week <= 30) return 'Cabbage';
  if (week <= 35) return 'Pineapple';
  return 'Watermelon';
}

export function PregnancyPage() {
  const { tr, session, setSession } = useApp();
  const pg = session.pregnancy;
  const [apptName, setApptName] = useState('');
  const [apptDate, setApptDate] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');

  const due = new Date(`${pg.dueDate}T00:00:00`);
  const today = new Date(`${toIsoDate(new Date())}T00:00:00`);
  const daysToDue = Math.max(0, Math.ceil((due - today) / 86400000));
  const currentWeek = Math.max(1, Math.min(40, Math.floor((280 - daysToDue) / 7) + 1));
  const trimester = currentWeek <= 13 ? '1st Trimester' : currentWeek <= 27 ? '2nd Trimester' : '3rd Trimester';
  const conception = new Date(due);
  conception.setDate(conception.getDate() - 266);

  const addKick = () => {
    setSession((s) => ({
      ...s,
      pregnancy: { ...s.pregnancy, kicks: s.pregnancy.kicks + 1, lastKick: new Date().toLocaleTimeString() },
    }));
  };

  const toggleCheck = (key) => {
    setSession((s) => ({
      ...s,
      pregnancy: {
        ...s.pregnancy,
        checklist: { ...s.pregnancy.checklist, [key]: !s.pregnancy.checklist[key] },
      },
    }));
  };

  const addChecklistItem = (e) => {
    e.preventDefault();
    const trimmed = newCheckItem.trim();
    if (!trimmed) return;
    setSession((s) => ({
      ...s,
      pregnancy: {
        ...s.pregnancy,
        checklist: { ...s.pregnancy.checklist, [trimmed]: false },
      },
    }));
    setNewCheckItem('');
  };

  const addAppt = (e) => {
    e.preventDefault();
    if (!apptName.trim() || !apptDate) return;
    setSession((s) => ({
      ...s,
      pregnancy: {
        ...s.pregnancy,
        appointments: [...s.pregnancy.appointments, { id: Date.now(), name: apptName.trim(), date: apptDate }],
      },
    }));
    setApptName('');
    setApptDate('');
  };

  const removeAppt = (id) => {
    setSession((s) => ({
      ...s,
      pregnancy: {
        ...s.pregnancy,
        appointments: s.pregnancy.appointments.filter((a) => a.id !== id),
      },
    }));
  };

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <HealthTabs active="pregnancy" />

      <div className="orange-card shape-wave-card" style={{ padding: 24, background: 'var(--grad-orange)', color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>{trimester.toUpperCase()} • {daysToDue} DAYS TO GO</div>
            <h2 style={{ margin: '4px 0', fontSize: 25, fontWeight: 800 }}>
              {tr('pregnancy')} — Week {currentWeek} of 40
            </h2>
            <p style={{ margin: 0, opacity: 0.94, fontSize: 14 }}>
              Baby size: <strong>{babySizeForWeek(currentWeek)}</strong> • Est. conception: <strong>{toIsoDate(conception)}</strong>
            </p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>Expected Due Date</label>
            <input
              type="date"
              value={pg.dueDate}
              onChange={(e) => setSession((s) => ({ ...s, pregnancy: { ...s.pregnancy, dueDate: e.target.value } }))}
              style={{ padding: '8px 12px', borderRadius: 12, border: 'none', fontWeight: 700 }}
            />
          </div>
        </div>
        <div style={{ marginTop: 14, height: 10, background: 'rgba(255,255,255,0.28)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ width: `${(currentWeek / 40) * 100}%`, height: '100%', background: '#fff' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <div className="orange-card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800 }}>Fetal Kick Counter</h3>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 38, fontWeight: 800, color: 'var(--orange-600)' }}>{pg.kicks}</span>
            <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 700 }}>/ 10 daily goal</span>
          </div>
          <div style={{ height: 8, background: 'var(--orange-100)', borderRadius: 999, overflow: 'hidden', margin: '8px 0' }}>
            <div style={{ width: `${Math.min(100, (pg.kicks / 10) * 100)}%`, height: '100%', background: 'var(--grad-orange)' }} />
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
            {pg.lastKick ? `Last movement: ${pg.lastKick}` : 'No kicks counted yet'}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-orange" onClick={addKick}>
              <Plus size={16} /> Count Kick
            </button>
            <button
              className="btn-outline-orange"
              onClick={() => setSession((s) => ({ ...s, pregnancy: { ...s.pregnancy, kicks: 0, lastKick: null } }))}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="orange-card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800 }}>Daily Prenatal Checklist</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
            {Object.entries(pg.checklist).map(([item, done]) => (
              <button
                key={item}
                onClick={() => toggleCheck(item)}
                style={{
                  textAlign: 'left',
                  background: done ? 'var(--orange-50)' : '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: '9px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                }}
              >
                {done ? <CheckSquare size={18} color="var(--orange-600)" /> : <Square size={18} color="var(--muted)" />}
                <span style={{ fontSize: 14, fontWeight: 600 }}>{item}</span>
              </button>
            ))}
          </div>
          <form onSubmit={addChecklistItem} style={{ display: 'flex', gap: 6 }}>
            <input
              className="input-orange"
              style={{ padding: '7px 10px', fontSize: 13 }}
              placeholder="Add task..."
              value={newCheckItem}
              onChange={(e) => setNewCheckItem(e.target.value)}
            />
            <button type="submit" className="btn-outline-orange" style={{ padding: '7px 12px', fontSize: 13 }}>
              Add
            </button>
          </form>
        </div>
      </div>

      <div className="orange-card" style={{ padding: 20 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 800 }}>Prenatal Appointments</h3>
        <form onSubmit={addAppt} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <input
            className="input-orange"
            style={{ flex: '2 1 180px' }}
            placeholder="Clinic or checkup name"
            value={apptName}
            onChange={(e) => setApptName(e.target.value)}
          />
          <input
            type="date"
            className="input-orange"
            style={{ flex: '1 1 140px' }}
            value={apptDate}
            onChange={(e) => setApptDate(e.target.value)}
          />
          <button type="submit" className="btn-orange">
            Add
          </button>
        </form>
        {pg.appointments.map((a) => (
          <div key={a.id} style={{ padding: '8px 12px', background: 'var(--orange-50)', borderRadius: 12, marginBottom: 6, fontSize: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><strong>{a.date}</strong> — {a.name}</span>
            <button onClick={() => removeAppt(a.id)} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer' }} aria-label="Remove">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PostpartumPage() {
  const { tr, session, setSession, navigate } = useApp();
  const pp = session.postpartum;
  const [feedMethod, setFeedMethod] = useState('Breastfeeding (Left)');
  const [feedMins, setFeedMins] = useState('15');
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    if (!pp.sleepStart) return;
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [pp.sleepStart]);

  const daysPostpartum = Math.max(0, Math.floor((new Date() - new Date(`${pp.birthDate}T00:00:00`)) / 86400000));
  const weeksPostpartum = Math.floor(daysPostpartum / 7);

  const addFeeding = (e) => {
    e.preventDefault();
    setSession((s) => ({
      ...s,
      postpartum: {
        ...s.postpartum,
        feedings: [
          { id: Date.now(), method: feedMethod, minutes: feedMins, time: new Date().toLocaleTimeString() },
          ...s.postpartum.feedings,
        ],
      },
    }));
  };

  const removeFeeding = (id) => {
    setSession((s) => ({
      ...s,
      postpartum: {
        ...s.postpartum,
        feedings: s.postpartum.feedings.filter((f) => f.id !== id),
      },
    }));
  };

  const toggleSleep = () => {
    setSession((s) => {
      if (!s.postpartum.sleepStart) {
        return { ...s, postpartum: { ...s.postpartum, sleepStart: Date.now() } };
      }
      const mins = Math.max(1, Math.round((Date.now() - s.postpartum.sleepStart) / 60000));
      return {
        ...s,
        postpartum: {
          ...s.postpartum,
          sleepStart: null,
          lastSleepMinutes: mins,
        },
      };
    });
  };

  const liveElapsedSec = pp.sleepStart ? Math.max(0, Math.floor((nowTick - pp.sleepStart) / 1000)) : 0;
  const liveClock = `${String(Math.floor(liveElapsedSec / 60)).padStart(2, '0')}:${String(liveElapsedSec % 60).padStart(2, '0')}`;

  const moods = ['Calm', 'Tired', 'Happy', 'Overwhelmed'];

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <HealthTabs active="postpartum" />

      <div
        className="orange-card shape-wave-card"
        style={{
          padding: 24,
          background: 'var(--grad-orange)',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 25, fontWeight: 800 }}>{tr('postpartum')}</h2>
          <p style={{ margin: '4px 0 0', opacity: 0.94 }}>
            Day <strong>{daysPostpartum}</strong> ({weeksPostpartum}w {daysPostpartum % 7}d postpartum)
          </p>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>Delivery Date</label>
          <input
            type="date"
            value={pp.birthDate}
            onChange={(e) => setSession((s) => ({ ...s, postpartum: { ...s.postpartum, birthDate: e.target.value } }))}
            style={{ padding: '8px 12px', borderRadius: 12, border: 'none', fontWeight: 700 }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div className="orange-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 800 }}>Diaper Counter</h3>
          <div style={{ fontSize: 34, fontWeight: 800, color: 'var(--orange-600)' }}>{pp.diapers}</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
            {pp.lastDiaper ? `Last logged: ${pp.lastDiaper}` : 'No diapers logged yet'}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-orange"
              onClick={() =>
                setSession((s) => ({
                  ...s,
                  postpartum: { ...s.postpartum, diapers: s.postpartum.diapers + 1, lastDiaper: new Date().toLocaleTimeString() },
                }))
              }
            >
              <Plus size={16} /> Log Diaper
            </button>
            <button
              className="btn-outline-orange"
              onClick={() => setSession((s) => ({ ...s, postpartum: { ...s.postpartum, diapers: 0, lastDiaper: null } }))}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="orange-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 800 }}>Live Sleep Timer</h3>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--orange-700)', marginBottom: 10 }}>
            {pp.sleepStart
              ? liveClock
              : pp.lastSleepMinutes != null
                ? `${pp.lastSleepMinutes} min`
                : '00:00'}
          </div>
          <button className="btn-orange" onClick={toggleSleep}>
            {pp.sleepStart ? <Sun size={16} /> : <Moon size={16} />}
            {pp.sleepStart ? 'Stop & Save Sleep' : 'Start Sleep Timer'}
          </button>
        </div>
      </div>

      <div className="orange-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Feeding Log</h3>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--orange-700)' }}>
            {pp.feedings.length} logged today
          </span>
        </div>
        <form onSubmit={addFeeding} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <select className="input-orange" style={{ flex: '1 1 180px' }} value={feedMethod} onChange={(e) => setFeedMethod(e.target.value)}>
            <option>Breastfeeding (Left)</option>
            <option>Breastfeeding (Right)</option>
            <option>Bottle</option>
            <option>Pumped</option>
          </select>
          <input
            type="number"
            min={1}
            className="input-orange"
            style={{ width: 110 }}
            value={feedMins}
            onChange={(e) => setFeedMins(e.target.value)}
            placeholder="min"
          />
          <button type="submit" className="btn-orange">Log Feeding</button>
        </form>
        {pp.feedings.map((f) => (
          <div key={f.id} style={{ padding: '8px 12px', background: 'var(--orange-50)', borderRadius: 12, marginBottom: 6, fontSize: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><strong>{f.time}</strong> — {f.method} ({f.minutes} min)</span>
            <button onClick={() => removeFeeding(f.id)} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer' }} aria-label="Remove">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="orange-card" style={{ padding: 20 }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800 }}>How are you feeling today?</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {moods.map((m) => (
            <button
              key={m}
              className={pp.mood === m ? 'btn-orange' : 'btn-outline-orange'}
              onClick={() => setSession((s) => ({ ...s, postpartum: { ...s.postpartum, mood: m } }))}
            >
              {m}
            </button>
          ))}
        </div>
        {pp.mood === 'Overwhelmed' && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 14, background: 'var(--orange-50)', fontSize: 14 }}>
            Postpartum feelings can be heavy, and you don&apos;t have to carry them alone.{' '}
            <button className="btn-ghost-orange" onClick={() => navigate('helplines')}>
              View Support Services
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
