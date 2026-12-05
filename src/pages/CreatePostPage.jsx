import React, { useState } from 'react';
import { Send, ShieldAlert } from 'lucide-react';
import { useApp } from '../core/appContext';
import { looksUrgent } from '../core/distressGuard';

export default function CreatePostPage() {
  const { setSession, navigate, setDistressOpen, showToast, tr } = useApp();
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    if (looksUrgent(trimmed)) {
      setDistressOpen(true);
      return;
    }

    setSession((s) => ({
      ...s,
      posts: [
        {
          id: `user:${Date.now()}`,
          author: author.trim() || tr('cp_anonymous'),
          createdAt: Date.now(),
          text: trimmed,
        },
        ...s.posts,
      ],
    }));
    showToast(tr('cp_toast'));
    navigate('home');
  };

  return (
    <div style={{ maxWidth: 620, margin: '0 auto' }}>
      <div className="orange-card shape-squircle" style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0, fontSize: 22, fontWeight: 800 }}>{tr('cp_title')}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 0 }}>
          {tr('cp_note')}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{tr('cp_name')}</label>
            <input
              className="input-orange"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={tr('cp_anonymous')}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{tr('cp_thought')}</label>
            <textarea
              className="input-orange"
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={tr('cp_ph')}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--orange-50)',
              padding: '10px 14px',
              borderRadius: 14,
              fontSize: 12.5,
              color: 'var(--orange-900)',
            }}
          >
            <ShieldAlert size={18} color="var(--orange-600)" />
            <span>{tr('cp_avoid')}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn-outline-orange" onClick={() => navigate('home')}>
              {tr('cp_cancel')}
            </button>
            <button type="submit" className="btn-orange">
              <Send size={16} />
              {tr('ig_post_btn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
