import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Edit3,
  Gamepad2,
  Hash,
  Headphones,
  Heart,
  HeartHandshake,
  HeartPulse,
  Lock,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { resolveLText } from '../core/i18n';
import mythsData from '../data/myths.json';

const FEATURE_CARDS = [
  {
    id: 'goh2',
    key: 'goh2_nav',
    descKey: 'desc_goh2',
    icon: Gamepad2,
    shape: 'shape-hex',
    bg: 'linear-gradient(135deg, #fb923c, #d9480f)',
  },
  {
    id: 'learn',
    key: 'learn',
    descKey: 'desc_learn',
    icon: BookOpen,
    shape: 'shape-squircle',
    bg: 'linear-gradient(135deg, #ff7e29, #ea580c)',
  },
  {
    id: 'checkin',
    key: 'checkin',
    descKey: 'desc_checkin',
    icon: ShieldCheck,
    shape: 'shape-blob-1',
    bg: 'linear-gradient(135deg, #ff6b1a, #c2410c)',
  },
  {
    id: 'plan',
    key: 'plan',
    descKey: 'desc_plan',
    icon: ClipboardCheck,
    shape: 'shape-blob-2',
    bg: 'linear-gradient(135deg, #f97316, #b45309)',
  },
  {
    id: 'helplines',
    key: 'support',
    descKey: 'desc_helplines',
    icon: HeartHandshake,
    shape: 'shape-wave-card',
    bg: 'linear-gradient(135deg, #ffa94d, #e8590c)',
  },
  {
    id: 'prepare',
    key: 'prepare',
    descKey: 'desc_prepare',
    icon: Edit3,
    shape: 'shape-chamfer',
    bg: 'linear-gradient(135deg, #fb923c, #ea580c)',
  },
  {
    id: 'friend',
    key: 'friend_guide',
    descKey: 'desc_friend',
    icon: Users,
    shape: 'shape-squircle',
    bg: 'linear-gradient(135deg, #ff922b, #e8590c)',
  },
  {
    id: 'myths',
    key: 'myths',
    descKey: 'desc_myths',
    icon: Megaphone,
    shape: 'shape-hex',
    bg: 'linear-gradient(135deg, #ff6b1a, #9a3412)',
  },
  {
    id: 'voice',
    key: 'voice_support',
    descKey: 'desc_voice',
    icon: Headphones,
    shape: 'shape-squircle',
    bg: 'linear-gradient(135deg, #ff7b00, #d9480f)',
  },
  {
    id: 'ussd',
    key: 'ussd',
    descKey: 'desc_ussd',
    icon: Hash,
    shape: 'shape-wave-card',
    bg: 'linear-gradient(135deg, #fdba74, #ea580c)',
  },
  {
    id: 'health',
    key: 'health',
    descKey: 'desc_health',
    icon: HeartPulse,
    shape: 'shape-blob-1',
    bg: 'linear-gradient(135deg, #ff8811, #c2410c)',
  },
];

function formatPostAge(ts, tr) {
  if (!ts) return tr('post_tip_label');
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return tr('just_now');
  if (mins < 60) return `${mins} ${tr('min_ago')}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ${tr('h_ago')}`;
  return `${Math.floor(hrs / 24)} ${tr('d_ago')}`;
}

const IG_STORIES = [
  { id: 's1', handle: 'selam.21', labelKey: 'story_boundaries', text: 'Saying "no" without guilt is a superpower every 18–34 woman deserves to practice.' },
  { id: 's2', handle: 'meron.25', labelKey: 'story_digital', text: 'Your phone passwords and live location belong to YOU—privacy is not secrecy.' },
  { id: 's3', handle: 'hana.29', labelKey: 'story_finance', text: 'Keep your own bank account & emergency fund. Financial freedom is safety.' },
  { id: 's4', handle: 'goh.safety', labelKey: 'story_safety', text: 'Keep a trusted friend, a code word, and emergency numbers (7711 / 991) ready.' },
  { id: 's5', handle: 'goh.health', labelKey: 'story_health', text: 'Track your cycle, pregnancy, or postpartum mood privately—zero server storage.' },
];

export default function HomePage() {
  const { lang, tr, navigate, session, setSession, showToast } = useApp();
  const [openComments, setOpenComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [savedPosts, setSavedPosts] = useState({});
  const [activeStory, setActiveStory] = useState(null);

  const tips = (mythsData.myths || []).map((m, idx) => ({
    id: `tip:${m.id}`,
    author: 'goh.awareness',
    subtitle: `Myth vs Fact • #${idx + 1}`,
    createdAt: null,
    headline: resolveLText(m.myth, lang),
    body: resolveLText(m.fact, lang),
    text: `${tr('myth_label')}: ${resolveLText(m.myth, lang)}\n${tr('fact_label')}: ${resolveLText(m.fact, lang)}`,
  }));

  const userPosts = session.posts.map((p) => ({
    ...p,
    author: p.author.toLowerCase().replace(/\s+/g, '.'),
    subtitle: 'Anonymous • Safe Space',
    headline: p.text,
    body: '',
  }));

  const allPosts = [...userPosts, ...tips];

  const toggleLike = (postId) => {
    setSession((s) => ({
      ...s,
      likes: { ...s.likes, [postId]: !s.likes[postId] },
    }));
  };

  const addComment = (postId) => {
    const txt = (commentInputs[postId] || '').trim();
    if (!txt) return;
    setSession((s) => ({
      ...s,
      comments: {
        ...s.comments,
        [postId]: [...(s.comments[postId] || []), { id: Date.now(), text: txt }],
      },
    }));
    setCommentInputs((c) => ({ ...c, [postId]: '' }));
  };

  const handleShare = async (post) => {
    if (navigator.share) {
      try {
        await navigator.share({ text: post.text });
        return;
      } catch {
        // fallback
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(post.text);
      showToast('Copied to clipboard (no app name included)');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 42 }} >
      {/* Website Hero Section */}
      < section
        className="orange-card shape-squircle"
        style={{
          padding: 'clamp(24px, 4vw, 44px)',
          background: 'linear-gradient(135deg, #fff4e6 0%, #ffe0c2 55%, #ffd0a6 100%)',
          position: 'relative',
          overflow: 'hidden',
          border: '1.5px solid var(--orange-200)',
        }}
      >
        {/* Background decorative orange shapes */}
        < div
          className="shape-blob-2"
          style={{
            position: 'absolute',
            right: -60,
            top: -50,
            width: 280,
            height: 280,
            background: 'rgba(255, 107, 26, 0.14)',
            pointerEvents: 'none',
          }}
        />
        < div
          className="shape-hex"
          style={{
            position: 'absolute',
            right: 120,
            bottom: -45,
            width: 150,
            height: 150,
            background: 'rgba(234, 88, 12, 0.1)',
            pointerEvents: 'none',
          }}
        />

        < div className="hero-grid" style={{ position: 'relative', zIndex: 2 }}>
          <div>
            <span
              className="shape-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#ffffff',
                color: 'var(--orange-800)',
                padding: '6px 14px',
                fontSize: 12.5,
                fontWeight: 800,
                border: '1px solid var(--orange-200)',
                marginBottom: 14,
              }}
            >
              <ShieldCheck size={15} color="var(--orange-600)" />
              {tr('hero_badge')}
            </span>

            <h1
              style={{
                margin: '0 0 12px',
                fontSize: 'clamp(1.9rem, 3.8vw, 2.85rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.025em',
                color: 'var(--espresso)',
              }}
            >
              {tr('hero_title_1')}{' '}
              <span style={{ color: 'var(--orange-600)' }}>{tr('hero_title_2')}</span>
            </h1>

            <p style={{ margin: '0 0 22px', fontSize: 16.5, lineHeight: 1.6, color: '#4a2c18', maxWidth: 560 }}>
              {tr('hero_desc')}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button className="btn-orange" onClick={() => navigate('goh2')}>
                <Gamepad2 size={17} />
                {tr('play_3d_game_btn')}
              </button>
              <button className="btn-outline-orange" style={{ background: '#fff' }} onClick={() => navigate('learn')}>
                <BookOpen size={17} />
                {tr('explore_learn_btn')}
              </button>
              <button className="btn-outline-orange" style={{ background: '#fff' }} onClick={() => navigate('checkin')}>
                <ShieldCheck size={17} />
                {tr('checkin')}
              </button>
              <button className="btn-outline-orange" style={{ background: '#fff' }} onClick={() => navigate('plan')}>
                <ClipboardCheck size={17} />
                {tr('plan')}
              </button>
            </div>
          </div>

          {/* Right Hero Visual: Shaped Orange Cards Collage */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 14 }}>
            <div
              className="shape-wave-card"
              style={{
                background: 'var(--grad-orange)',
                color: '#fff',
                padding: 20,
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <Lock size={24} style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 18, fontWeight: 800 }}>{tr('hero_card_calc_title')}</div>
              <div style={{ fontSize: 12.5, opacity: 0.92, marginTop: 4 }}>
                {tr('hero_card_calc_desc')}
              </div>
            </div>

            <div
              className="shape-squircle"
              style={{
                background: '#ffffff',
                border: '1.5px solid var(--orange-200)',
                padding: 20,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <Sparkles size={24} color="var(--orange-600)" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--espresso)' }}>{tr('hero_card_lang_title')}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                {tr('hero_card_lang_desc')}
              </div>
            </div>

            <div
              className="shape-squircle"
              style={{
                background: '#ffffff',
                border: '1.5px solid var(--orange-200)',
                padding: 20,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <HeartPulse size={24} color="var(--orange-600)" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--espresso)' }}>{tr('hero_card_health_title')}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                {tr('hero_card_health_desc')}
              </div>
            </div>

            <div
              className="shape-chamfer"
              style={{
                background: '#fffaf5',
                border: '1.5px solid var(--orange-300)',
                padding: 20,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <Hash size={24} color="var(--orange-700)" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--espresso)' }}>{tr('hero_card_ussd_title')}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                {tr('hero_card_ussd_desc')}
              </div>
            </div>
          </div>
        </div >
      </section >

      {/* Ethiopian Reality Context (EDHS 2024–2025) */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div className="orange-card" style={{ padding: 18, background: '#fff7ed' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--orange-600)' }}>24%</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--espresso)' }}>{tr('edhs_physical')}</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>{tr('edhs_physical_desc')}</div>
        </div>
        <div className="orange-card" style={{ padding: 18, background: '#fff7ed' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--orange-600)' }}>8%</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--espresso)' }}>{tr('edhs_sexual')}</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>{tr('edhs_sexual_desc')}</div>
        </div>
        <div className="orange-card" style={{ padding: 18, background: '#fff7ed' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--orange-600)' }}>58%</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--espresso)' }}>{tr('edhs_silent')}</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>{tr('edhs_silent_desc')}</div>
        </div>
      </section>

      {/* Suggested Next-Phase Idea: Teaching Men Through Respect Bingo & Ally Ludo */}
      <section
        className="orange-card shape-wave-card"
        style={{
          padding: '24px 26px',
          background: 'linear-gradient(135deg, #fff3e6 0%, #ffe4cc 100%)',
          border: '1.5px solid var(--orange-300)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
        }}
      >
        <div style={{ maxWidth: 740 }}>
          <span
            className="shape-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--grad-orange)',
              color: '#fff',
              padding: '4px 12px',
              fontSize: 11.5,
              fontWeight: 800,
              marginBottom: 8,
            }}
          >
            <Gamepad2 size={14} />
            {tr('idea_badge')}
          </span>
          <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800, color: 'var(--espresso)' }}>
            {tr('idea_title')}
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 14.5, lineHeight: 1.55, color: '#4a2c18' }}>
            {tr('idea_desc')}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span className="shape-pill" style={{ background: '#fff', border: '1px solid var(--orange-200)', padding: '5px 12px', fontSize: 12.5, fontWeight: 700, color: 'var(--orange-800)' }}>
              {tr('idea_pill_1')}
            </span>
            <span className="shape-pill" style={{ background: '#fff', border: '1px solid var(--orange-200)', padding: '5px 12px', fontSize: 12.5, fontWeight: 700, color: 'var(--orange-800)' }}>
              {tr('idea_pill_2')}
            </span>
            <span className="shape-pill" style={{ background: '#fff', border: '1px solid var(--orange-200)', padding: '5px 12px', fontSize: 12.5, fontWeight: 700, color: 'var(--orange-800)' }}>
              {tr('idea_pill_3')}
            </span>
          </div>
        </div>
      </section>

      {/* Website Tools & Features Directory */}
      < section >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('explore_tools')}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 14.5, color: 'var(--muted)' }}>
              {tr('explore_tools_sub')}
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 18 }}>
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => navigate(card.id)}
                className="orange-card"
                style={{
                  padding: 22,
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-3px)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                <div>
                  <div
                    className={card.shape}
                    style={{
                      width: 52,
                      height: 52,
                      background: card.bg,
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 14,
                      boxShadow: '0 6px 16px rgba(234, 88, 12, 0.24)',
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800, color: 'var(--espresso)' }}>
                    {tr(card.key)}
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--muted)' }}>{tr(card.descKey)}</p>
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: 'var(--orange-700)',
                  }}
                >
                  {tr('open_btn')} <ArrowRight size={15} />
                </div>
              </button>
            );
          })}
        </div>
      </section >

      {/* Community & Awareness Feed (Instagram-inspired) */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="shape-hex"
              style={{
                width: 38,
                height: 38,
                background: 'var(--grad-orange)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{tr('community_title')}</h2>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                {tr('community_sub')}
              </div>
            </div>
          </div>
          <button className="btn-orange" onClick={() => navigate('create_post')}>
            <Plus size={16} />
            {tr('new_post')}
          </button>
        </div>

        {/* Instagram-style Stories Bar */}
        <div
          className="orange-card"
          style={{
            padding: '14px 16px',
            marginBottom: 20,
            display: 'flex',
            gap: 18,
            overflowX: 'auto',
            alignItems: 'center',
          }}
        >
          <button
            onClick={() => navigate('create_post')}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                border: '2px dashed var(--orange-500)',
                background: 'var(--orange-50)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--orange-700)',
              }}
            >
              <Plus size={24} />
            </div>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--espresso)' }}>{tr('your_story')}</span>
          </button>

          {IG_STORIES.map((story) => (
            <button
              key={story.id}
              onClick={() => setActiveStory(story)}
              style={{
                background: 'none',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  padding: 3,
                  background: 'linear-gradient(135deg, #fbbf24, #ff6b1a, #c2410c)',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: '#fff',
                    border: '2px solid #fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: 18,
                    color: 'var(--orange-700)',
                  }}
                >
                  {story.handle.slice(0, 1).toUpperCase()}
                </div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--espresso)' }}>{tr(story.labelKey)}</span>
            </button>
          ))}
        </div>

        {/* IG Posts Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 20 }}>
          {allPosts.map((post, idx) => {
            const liked = Boolean(session.likes[post.id]);
            const saved = Boolean(savedPosts[post.id]);
            const comments = session.comments[post.id] || [];
            const isOpen = Boolean(openComments[post.id]);
            const cardGradients = [
              'linear-gradient(135deg, #ff8c38 0%, #ea580c 100%)',
              'linear-gradient(135deg, #fb923c 0%, #c2410c 100%)',
              'linear-gradient(135deg, #f97316 0%, #9a3412 100%)',
            ];

            return (
              <article
                key={post.id}
                className="orange-card"
                style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                {/* IG Post Header */}
                <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        padding: 2,
                        background: 'var(--grad-orange)',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          background: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: 13,
                          color: 'var(--orange-700)',
                        }}
                      >
                        {post.author.slice(0, 1).toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13.5 }}>@{post.author}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        {post.subtitle || formatPostAge(post.createdAt, tr)}
                      </div>
                    </div>
                  </div>
                  <MoreHorizontal size={18} color="var(--muted)" />
                </div>

                {/* IG Visual Media Frame */}
                <div
                  style={{
                    background: cardGradients[idx % cardGradients.length],
                    color: '#ffffff',
                    padding: '28px 22px',
                    minHeight: 210,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="shape-blob-1"
                    style={{
                      position: 'absolute',
                      right: -30,
                      bottom: -30,
                      width: 120,
                      height: 120,
                      background: 'rgba(255,255,255,0.12)',
                      pointerEvents: 'none',
                    }}
                  />
                  {post.body && (
                    <span
                      className="shape-pill"
                      style={{
                        alignSelf: 'flex-start',
                        background: 'rgba(255,255,255,0.22)',
                        padding: '3px 10px',
                        fontSize: 11,
                        fontWeight: 800,
                        marginBottom: 10,
                      }}
                    >
                      {tr('myth_label').toUpperCase()}
                    </span>
                  )}
                  <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.4, position: 'relative', zIndex: 1 }}>
                    “{post.headline}”
                  </div>
                </div>

                {/* IG Action Row */}
                <div style={{ padding: '10px 14px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                      onClick={() => toggleLike(post.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      aria-label="Like"
                    >
                      <Heart size={22} fill={liked ? '#ea580c' : 'none'} color={liked ? '#ea580c' : 'var(--espresso)'} />
                    </button>
                    <button
                      onClick={() => setOpenComments((o) => ({ ...o, [post.id]: !o[post.id] }))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'inline-flex', alignItems: 'center' }}
                      aria-label="Comment"
                    >
                      <MessageCircle size={22} color="var(--espresso)" />
                    </button>
                    <button
                      onClick={() => handleShare(post)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'inline-flex', alignItems: 'center' }}
                      aria-label="Share"
                    >
                      <Send size={21} color="var(--espresso)" />
                    </button>
                  </div>
                  <button
                    onClick={() => setSavedPosts((s) => ({ ...s, [post.id]: !s[post.id] }))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                    aria-label="Save"
                  >
                    <Bookmark size={21} fill={saved ? 'var(--orange-600)' : 'none'} color={saved ? 'var(--orange-600)' : 'var(--espresso)'} />
                  </button>
                </div>

                {/* IG Caption & Comments */}
                <div style={{ padding: '4px 16px 16px', fontSize: 13.5, lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 800, marginBottom: 4 }}>{liked ? tr('ig_likes_1') : tr('ig_likes_0')}</div>
                  <div>
                    <strong>@{post.author}</strong>{' '}
                    <span>{post.body || post.text}</span>{' '}
                    <span style={{ color: 'var(--orange-700)', fontWeight: 600 }}>{tr('ig_hashtags')}</span>
                  </div>

                  {comments.length > 0 && (
                    <button
                      onClick={() => setOpenComments((o) => ({ ...o, [post.id]: !o[post.id] }))}
                      style={{ background: 'none', border: 'none', padding: '4px 0', color: 'var(--muted)', fontSize: 12.5, cursor: 'pointer' }}
                    >
                      View all {comments.length} comments
                    </button>
                  )}

                  {isOpen && (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--orange-100)' }}>
                      {comments.map((c) => (
                        <div key={c.id} style={{ fontSize: 13, marginBottom: 4 }}>
                          <strong>@you</strong> {c.text}
                        </div>
                      ))}
                      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                        <input
                          className="input-orange"
                          style={{ padding: '7px 12px', fontSize: 13 }}
                          placeholder="Add a comment..."
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => setCommentInputs((c) => ({ ...c, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && addComment(post.id)}
                        />
                        <button className="btn-orange" style={{ padding: '7px 12px' }} onClick={() => addComment(post.id)}>
                          Post
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* IG Story Viewer Modal */}
        {activeStory && (
          <div
            onClick={() => setActiveStory(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(20, 10, 4, 0.78)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
              zIndex: 1000,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="shape-squircle"
              style={{
                maxWidth: 380,
                width: '100%',
                minHeight: 420,
                background: 'var(--grad-orange)',
                color: '#fff',
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
              }}
            >
              <div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.35)', borderRadius: 999, marginBottom: 14 }}>
                  <div style={{ width: '100%', height: '100%', background: '#fff', borderRadius: 999 }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>@{activeStory.handle} • {activeStory.label}</div>
                  <button
                    onClick={() => setActiveStory(null)}
                    style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                    aria-label="Close story"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>
              <p style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.4 }}>{activeStory.text}</p>
              <div style={{ fontSize: 12.5, opacity: 0.9 }}>Tap outside or close to return to feed</div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
