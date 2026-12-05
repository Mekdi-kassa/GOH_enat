import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../core/appContext';

const ROWS = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '=', ''],
];

function evaluateExpression(expr) {
  if (!expr) return null;
  const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[0-9+\-*/.%() ]+$/.test(sanitized)) return null;
  try {
    // Handle percentage as /100
    const withPct = sanitized.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
    // eslint-disable-next-line no-new-func
    const val = Function(`"use strict"; return (${withPct})`)();
    if (typeof val !== 'number' || !Number.isFinite(val)) return null;
    return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(8)));
  } catch {
    return null;
  }
}

export default function CalculatorDisguise() {
  const { tryUnlock } = useApp();
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('');
  const [keys, setKeys] = useState('');

  const press = useCallback(
    async (k) => {
      if (!k) return;
      const nextKeys = (keys + k).slice(-16);
      setKeys(nextKeys);
      const unlocked = await tryUnlock(nextKeys);
      if (unlocked) return;

      if (k === 'C') {
        setExpr('');
        setResult('');
      } else if (k === '⌫') {
        setExpr((e) => e.slice(0, -1));
      } else if (k === '=') {
        const val = evaluateExpression(expr);
        if (val !== null) {
          setResult(val);
          setExpr(val);
        } else {
          setResult('Error');
        }
      } else {
        setExpr((e) => e + k);
      }
    },
    [expr, keys, tryUnlock]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (/^[0-9+\-*/.%]$/.test(e.key)) {
        const mapped = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key;
        press(mapped);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        press('=');
      } else if (e.key === 'Backspace') {
        press('⌫');
      } else if (e.key.toLowerCase() === 'c') {
        press('C');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [press]);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#1e2429',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 360,
          background: '#262e35',
          borderRadius: 24,
          padding: 20,
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
          color: '#ffffff',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            color: '#94a3b8',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <span>Calculator</span>
          <span style={{ fontSize: 11, opacity: 0.7 }}>Standard</span>
        </div>

        <div
          style={{
            background: '#1a2025',
            borderRadius: 16,
            padding: '18px 16px',
            minHeight: 108,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'flex-end',
            marginBottom: 18,
            wordBreak: 'break-all',
          }}
        >
          <div style={{ fontSize: 18, color: '#94a3b8', minHeight: 24 }}>{expr || '0'}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: '#f8fafc', marginTop: 4 }}>
            {result || (expr ? '' : '0')}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {ROWS.flat().map((k, idx) => {
            if (!k) return <div key={idx} />;
            const isOp = ['÷', '×', '-', '+', '='].includes(k);
            const isFn = ['C', '⌫', '%'].includes(k);
            return (
              <button
                key={idx}
                onClick={() => press(k)}
                style={{
                  height: 60,
                  borderRadius: 16,
                  border: 'none',
                  fontSize: 20,
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: k === '=' ? '#3b82f6' : isOp ? '#334155' : isFn ? '#475569' : '#2d3748',
                  color: '#ffffff',
                  transition: 'filter 0.1s',
                }}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
