"use client";

import { useState, useRef, useEffect } from "react";
import {
  ThumbsUp, Share2, MoreHorizontal, Plus, Search, Shield,
  CheckCircle2, Clock, Lock, ChevronDown, X, Tag, Link2,
  Flame, Bug, Trophy, Rocket, DollarSign, Target,
  SlidersHorizontal, MessageSquare, Send,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type BannerType = "critical" | "high" | "hall_of_fame" | "milestone" | "program";
type PostType   = "achievement" | "announcement";
type UserRole   = "hacker" | "company" | "evaluator" | "admin";

interface Author {
  name: string;
  avatar: string;
  role: UserRole;
  rank?: number;
}

interface Comment {
  id: number;
  author: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
  liked: boolean;
}

interface Post {
  id: number;
  author: Author;
  type: PostType;
  banner: BannerType;
  title: string;
  content: string;
  tags: string[];
  reward?: string;
  severity?: string;
  likes: number;
  time: string;
  liked: boolean;
  saved: boolean;
  comments: Comment[];
}

interface ResolvedReport {
  id: string;
  title: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  program: string;
  reward: string;
}

// ─── Banner config ────────────────────────────────────────────────────────────

type BannerMeta = {
  label: string;
  pattern: "dots" | "grid" | "hex" | "circuit" | "wave";
  Icon: React.FC<{ className?: string }>;
};

const BANNER_META: Record<BannerType, BannerMeta> = {
  critical:     { label: "Critical Finding", pattern: "dots",    Icon: Flame  },
  high:         { label: "High Severity",    pattern: "grid",    Icon: Bug    },
  hall_of_fame: { label: "Hall of Fame",     pattern: "hex",     Icon: Trophy },
  milestone:    { label: "Milestone",        pattern: "circuit", Icon: Target },
  program:      { label: "New Program",      pattern: "wave",    Icon: Rocket },
};

// ─── Pattern overlay ──────────────────────────────────────────────────────────

function PatternOverlay({ type }: { type: BannerType }) {
  const { pattern } = BANNER_META[type];
  const uid = type;

  if (pattern === "dots") return (
    <svg className="absolute inset-0 w-full h-full text-primary" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.12 }}>
      <defs>
        <pattern id={`p-${uid}`} x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p-${uid})`} />
    </svg>
  );
  if (pattern === "grid") return (
    <svg className="absolute inset-0 w-full h-full text-primary" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.1 }}>
      <defs>
        <pattern id={`p-${uid}`} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p-${uid})`} />
    </svg>
  );
  if (pattern === "hex") return (
    <svg className="absolute inset-0 w-full h-full text-primary" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.1 }}>
      <defs>
        <pattern id={`p-${uid}`} x="0" y="0" width="28" height="32" patternUnits="userSpaceOnUse">
          <path d="M14 2 L26 9 L26 23 L14 30 L2 23 L2 9 Z" fill="none" stroke="currentColor" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p-${uid})`} />
    </svg>
  );
  if (pattern === "circuit") return (
    <svg className="absolute inset-0 w-full h-full text-primary" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.1 }}>
      <defs>
        <pattern id={`p-${uid}`} x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M16 0 L16 12 M16 20 L16 32 M0 16 L12 16 M20 16 L32 16" fill="none" stroke="currentColor" strokeWidth="0.7" />
          <circle cx="16" cy="16" r="2.5" fill="none" stroke="currentColor" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p-${uid})`} />
    </svg>
  );
  return (
    <svg className="absolute inset-0 w-full h-full text-primary" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.1 }}>
      <defs>
        <pattern id={`p-${uid}`} x="0" y="0" width="40" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 10 Q10 0 20 10 Q30 20 40 10" fill="none" stroke="currentColor" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p-${uid})`} />
    </svg>
  );
}

// ─── Achievement Banner ───────────────────────────────────────────────────────

function AchievementBanner({ type, title, reward, severity }: {
  type: BannerType; title: string; reward?: string; severity?: string;
}) {
  const { label, Icon } = BANNER_META[type];
  return (
    <div className="relative overflow-hidden rounded-xl border border-primary/25 bg-card">
      <PatternOverlay type={type} />
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-card to-transparent pointer-events-none" />
      <div className="relative flex items-center gap-3 px-4 py-3.5 pl-5">
        <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border bg-primary/15 border-primary/25">
          <Icon className="w-[18px] h-[18px] text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md mb-1.5 bg-primary/15 text-primary border border-primary/25">
            {label}
          </span>
          <p className="text-foreground font-semibold text-[13px] leading-snug line-clamp-2 mb-1.5">
            {title}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {reward && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/25">
                <DollarSign className="w-3 h-3" />
                {reward.replace("$", "")}
              </span>
            )}
            {severity && (
              <span className="text-[11px] text-muted-foreground font-medium">
                {severity} Severity
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Comment Item ─────────────────────────────────────────────────────────────

function CommentItem({ comment, onLike }: { comment: Comment; onLike: (id: number) => void }) {
  return (
    <div className="flex gap-2.5">
      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary shrink-0 mt-0.5">
        {comment.avatar}
      </div>
      <div className="flex-1 min-w-0">
        <div className="bg-muted rounded-2xl rounded-tl-sm px-3 py-2">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-primary text-sm font-semibold">{comment.author}</span>
            <span className="text-muted-foreground text-xs">{comment.time}</span>
          </div>
          <p className="text-foreground text-sm leading-relaxed">{comment.text}</p>
        </div>
        <div className="flex items-center gap-3 mt-1 pl-1">
          <button
            onClick={() => onLike(comment.id)}
            className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
              comment.liked ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ThumbsUp className={`w-3 h-3 ${comment.liked ? "fill-primary" : ""}`} />
            {comment.likes > 0 && <span>{comment.likes}</span>}
            <span className="ml-0.5">Like</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Comment Section ──────────────────────────────────────────────────────────

function CommentSection({ postId, comments, onAddComment, onLikeComment }: {
  postId: number;
  comments: Comment[];
  onAddComment: (postId: number, text: string) => void;
  onLikeComment: (postId: number, commentId: number) => void;
}) {
  const [text, setText] = useState("");
  const scrollRef       = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments.length]);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddComment(postId, trimmed);
    setText("");
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border px-4 pt-3 pb-4 space-y-3">
      {/* Scrollable list — ~3 visible, scroll for the rest */}
      <div
        ref={scrollRef}
        className="space-y-3 max-h-52 overflow-y-auto pr-1"
        style={{ scrollbarWidth: "thin", scrollbarColor: "hsl(var(--border)) transparent" }}
      >
        {comments.map(c => (
          <CommentItem key={c.id} comment={c} onLike={id => onLikeComment(postId, id)} />
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2.5 items-end">
        <div className="flex-1 flex items-end gap-2 bg-muted rounded-2xl px-3 py-2">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Write a comment…"
            rows={1}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none leading-relaxed"
            style={{ minHeight: "20px", maxHeight: "80px" }}
          />
          <button
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="text-white rounded-full bg-primary p-2 disabled:opacity-40 transition-opacity shrink-0"
            aria-label="Send comment"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Static data ──────────────────────────────────────────────────────────────

const SEV_TO_BANNER: Record<string, BannerType> = {
  Critical: "critical", High: "high", Medium: "milestone", Low: "milestone",
};

const RESOLVED_REPORTS: ResolvedReport[] = [
  { id: "r1", title: "Reflected XSS in Search Function",         severity: "High",     program: "Google Web App Security", reward: "$3,200"  },
  { id: "r2", title: "Open Redirect in Login Redirect URL",      severity: "Medium",   program: "Google App Security",     reward: "$800"    },
  { id: "r3", title: "Unauthorized Access to AI Model Metadata", severity: "Critical", program: "Google AI Security",      reward: "$12,000" },
  { id: "r4", title: "Info Disclosure on Web Page",              severity: "Low",      program: "api research",            reward: "$200"    },
];

const POST_RULES = [
  "Only share fully resolved reports",
  "Never include exploit code or PoC details",
  "Respect program disclosure policies",
  "No duplicate or spam posts",
];

const INITIAL_POSTS: Post[] = [
  {
    id: 1,
    author: { name: "0xNihal", avatar: "N", role: "hacker", rank: 1 },
    type: "achievement", banner: "critical",
    title: "Unauthorized Access to AI Model Metadata via Public API",
    content: "After weeks of research, found that the public API exposed internal model metadata without authentication. Chaining it with SSRF gave full read access to internal model configs. Rewarded $12,000.",
    tags: ["SSRF", "AI Security", "Google"],
    reward: "$12,000", severity: "Critical",
    likes: 142, time: "2h ago", liked: false, saved: false,
    comments: [
      { id: 1, author: "sec_phantom", avatar: "S", text: "Insane chain! Did you use Burp Suite to catch the SSRF endpoint or manual testing?", time: "1h ago",  likes: 4, liked: false },
      { id: 2, author: "r4nk_z3ro",   avatar: "R", text: "SSRF + metadata exposure is a classic combo. Well executed!",                        time: "45m ago", likes: 2, liked: false },
      { id: 3, author: "vuln_artist",  avatar: "V", text: "Which cloud provider? AWS IMDSv1 or something else?",                                 time: "30m ago", likes: 1, liked: false },
      { id: 4, author: "h4x_turtle",  avatar: "H", text: "Congrats! $12k is massive for this type of bug.",                                     time: "15m ago", likes: 3, liked: false },
    ],
  },
  {
    id: 2,
    author: { name: "Google Security", avatar: "G", role: "company" },
    type: "announcement", banner: "program",
    title: "New Program: Google AI Security Research",
    content: "Launching a dedicated bug bounty for AI/ML infrastructure. Scope includes model endpoints, training pipelines and AI APIs. Rewards up to $50,000 for critical findings.",
    tags: ["AI Security", "New Program"],
    reward: "Up to $50,000",
    likes: 234, time: "1d ago", liked: false, saved: true,
    comments: [
      { id: 1, author: "0xNihal",     avatar: "N", text: "Already signed up. AI security is the next frontier.",   time: "22h ago", likes: 8, liked: true  },
      { id: 2, author: "sec_phantom", avatar: "S", text: "Is model extraction in scope? Would love clarification.", time: "20h ago", likes: 5, liked: false },
    ],
  },
  {
    id: 3,
    author: { name: "r4nk_z3ro", avatar: "R", role: "hacker", rank: 7 },
    type: "achievement", banner: "hall_of_fame",
    title: "Added to Microsoft Hall of Fame",
    content: "Stored XSS in Azure DevOps affecting thousands of enterprise teams. 6 months of persistence — hall of fame entry made it worth every hour.",
    tags: ["XSS", "Azure", "Hall of Fame"],
    likes: 198, time: "2d ago", liked: false, saved: false,
    comments: [
      { id: 1, author: "vuln_artist", avatar: "V", text: "6 months! That's the grind right there. Respect.",  time: "1d ago",  likes: 6, liked: false },
      { id: 2, author: "0xNihal",     avatar: "N", text: "Stored XSS in DevOps is wild — pipeline poisoning?", time: "22h ago", likes: 3, liked: false },
      { id: 3, author: "h4x_turtle",  avatar: "H", text: "Well deserved! HoF entries are badges of honour.",   time: "18h ago", likes: 2, liked: false },
    ],
  },
  {
    id: 4,
    author: { name: "vuln_artist", avatar: "V", role: "hacker", rank: 12 },
    type: "achievement", banner: "milestone",
    title: "100 Resolved Reports — 18 Months In",
    content: "Started from zero. 18 months, 23 programs, 100 resolved reports. If you're just getting started — the curve is brutal but real. AMA in comments.",
    tags: ["Milestone", "Community"],
    likes: 312, time: "3d ago", liked: true, saved: true,
    comments: [
      { id: 1, author: "0xNihal",    avatar: "N", text: "What was your hardest program to crack?",                time: "2d ago",  likes: 9, liked: false },
      { id: 2, author: "r4nk_z3ro",  avatar: "R", text: "This is so motivating. Currently at 12 reports myself.", time: "2d ago",  likes: 7, liked: false },
      { id: 3, author: "sec_phantom", avatar: "S", text: "How long before your first valid report?",              time: "1d ago",  likes: 5, liked: false },
      { id: 4, author: "h4x_turtle",  avatar: "H", text: "Any tips for beginners on choosing a program?",         time: "1d ago",  likes: 4, liked: false },
      { id: 5, author: "byte_bandit", avatar: "B", text: "100 reports in 18 months is insane pace. Congrats!",    time: "20h ago", likes: 3, liked: false },
    ],
  },
];

// ─── Severity badge ───────────────────────────────────────────────────────────

function SeverityBadge({ severity }: { severity: string }) {
  const cls =
    severity === "Critical" ? "bg-red-500/10 text-red-400" :
    severity === "High"     ? "bg-orange-500/10 text-orange-400" :
    severity === "Medium"   ? "bg-yellow-500/10 text-yellow-400" :
                              "bg-muted text-muted-foreground";
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${cls}`}>
      {severity}
    </span>
  );
}

// ─── Post Card ────────────────────────────────────────────────────────────────

function PostCard({
  post, onLike, onAddComment, onLikeComment, onToggleComments, showComments,
}: {
  post: Post;
  onLike: (id: number) => void;
  onAddComment: (postId: number, text: string) => void;
  onLikeComment: (postId: number, commentId: number) => void;
  onToggleComments: (id: number) => void;
  showComments: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = post.content.length > 160;

  return (
    <article className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-4 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/40 flex items-center justify-center font-bold text-primary shrink-0">
            {post.author.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-foreground font-semibold">{post.author.name}</span>
              {post.author.rank && (
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  #{post.author.rank}
                </span>
              )}
            </div>
            <span className="text-muted-foreground text-xs">{post.author.role?.toUpperCase()} · {post.time}</span>
          </div>
        </div>
        <button
          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground shrink-0 ml-2"
          aria-label="More options"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Banner */}
      <div className="px-4 pb-3">
        <AchievementBanner type={post.banner} title={post.title} reward={post.reward} severity={post.severity} />
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-muted-foreground leading-relaxed">
          {isLong && !expanded ? post.content.slice(0, 160) + "…" : post.content}
        </p>
        {isLong && (
          <button onClick={() => setExpanded(!expanded)} className="text-sm mt-1 font-semibold text-primary hover:opacity-80 transition-opacity">
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {post.tags.map(tag => (
              <span key={tag} className="text-sm px-2 py-0.5 rounded-full bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="px-4 py-2 border-t border-border flex items-center justify-between">
        <span className="text-muted-foreground text-sm">{post.likes} likes</span>
        <button onClick={() => onToggleComments(post.id)} className="text-muted-foreground text-sm hover:text-foreground transition-colors">
          {post.comments.length} comment{post.comments.length !== 1 ? "s" : ""}
        </button>
      </div>

      {/* Actions */}
      <div className="px-3 pb-3 pt-1 flex items-center gap-1">
        <button
          onClick={() => onLike(post.id)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors
            ${post.liked ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
        >
          <ThumbsUp className={`w-4 h-4 ${post.liked ? "fill-primary" : ""}`} />
          <span>Like</span>
        </button>
        <button
          onClick={() => onToggleComments(post.id)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors
            ${showComments ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Comment</span>
        </button>
        <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
          <Share2 className="w-4 h-4" />
          <span>Share</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <CommentSection
          postId={post.id}
          comments={post.comments}
          onAddComment={onAddComment}
          onLikeComment={onLikeComment}
        />
      )}
    </article>
  );
}

// ─── Create Post Modal ────────────────────────────────────────────────────────

function CreatePostModal({ onClose }: { onClose: () => void }) {
  const [selectedReport, setSelectedReport] = useState<ResolvedReport | null>(null);
  const [content, setContent] = useState("");
  const [open, setOpen]       = useState(false);
  const bannerType: BannerType = selectedReport ? SEV_TO_BANNER[selectedReport.severity] : "milestone";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-background/80 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-border bg-card max-h-[90vh] flex flex-col">
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <h3 className="text-foreground font-bold text-base">Share Achievement</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Select Resolved Report <span className="text-primary">*</span>
            </label>
            <button
              onClick={() => setOpen(!open)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-border bg-background hover:border-primary/40 transition-colors text-sm"
            >
              {selectedReport
                ? <span className="text-foreground font-medium truncate mr-2">{selectedReport.title}</span>
                : <span className="text-muted-foreground">Pick a resolved report…</span>}
              <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open && (
              <div className="mt-1 rounded-xl border border-border bg-card overflow-hidden shadow-lg">
                {RESOLVED_REPORTS.map(r => (
                  <button
                    key={r.id}
                    onClick={() => { setSelectedReport(r); setOpen(false); }}
                    className="w-full flex items-center justify-between px-3 py-3 hover:bg-muted transition-colors border-b border-border last:border-0 text-left gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-foreground text-sm font-medium truncate">{r.title}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{r.program}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-primary">{r.reward}</span>
                      <SeverityBadge severity={r.severity} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectedReport && (
            <AchievementBanner type={bannerType} title={selectedReport.title} reward={selectedReport.reward} severity={selectedReport.severity} />
          )}
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Add a caption — share your approach, what you learned…"
            rows={3}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 transition-colors"
          />
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1">
              {([<Tag className="w-4 h-4" />, <Link2 className="w-4 h-4" />] as React.ReactNode[]).map((icon, i) => (
                <button key={i} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">{icon}</button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
              <button disabled={!selectedReport} className="px-5 py-2 rounded-xl text-sm font-bold bg-primary text-primary-foreground disabled:opacity-40 transition-opacity">Post</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Rules drawer (mobile) ────────────────────────────────────────────────────

function RulesDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 flex items-end bg-background/80 backdrop-blur-sm lg:hidden"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full rounded-t-2xl border border-border bg-card p-5">
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-primary" />
          <p className="text-foreground font-semibold text-sm">Post Rules</p>
        </div>
        <div className="space-y-3">
          {POST_RULES.map((rule, i) => (
            <div key={i} className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary/60 mt-0.5 shrink-0" />
              <p className="text-muted-foreground text-sm leading-relaxed">{rule}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-border flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-muted-foreground text-sm leading-relaxed">Posts are linked to resolved reports only.</p>
        </div>
        <button onClick={onClose} className="mt-5 w-full py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-muted/80 transition-colors">
          Close
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CommunityPage() {
  const [posts, setPosts]               = useState<Post[]>(INITIAL_POSTS);
  const [activeFilter, setFilter]       = useState("All");
  const [showModal, setShowModal]       = useState(false);
  const [showRules, setShowRules]       = useState(false);
  const [search, setSearch]             = useState("");
  const [openComments, setOpenComments] = useState<Set<number>>(new Set());

  const handleLike = (id: number) =>
    setPosts(prev => prev.map(p =>
      p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
    ));

  const handleToggleComments = (id: number) =>
    setOpenComments(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const handleAddComment = (postId: number, text: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const newComment: Comment = {
        id: Date.now(),
        author: "0xNihal",
        avatar: "N",
        text,
        time: "just now",
        likes: 0,
        liked: false,
      };
      return { ...p, comments: [...p.comments, newComment] };
    }));
  };

  const handleLikeComment = (postId: number, commentId: number) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: p.comments.map(c =>
          c.id === commentId
            ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 }
            : c
        ),
      };
    }));
  };

  const filtered = posts
    .filter(p =>
      activeFilter === "All"          ? true :
      activeFilter === "Achievements" ? p.type === "achievement" :
                                        p.type === "announcement"
    )
    .filter(p =>
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.content.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="container p-3 sm:p-4 lg:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {showModal && <CreatePostModal onClose={() => setShowModal(false)} />}
      <RulesDrawer open={showRules} onClose={() => setShowRules(false)} />

      {/* Heading */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl text-primary font-bold">Community</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Achievements & announcements</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowRules(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border border-border bg-card text-muted-foreground hover:text-foreground transition-colors lg:hidden"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Post </span>
            <span className="sm:hidden">Post</span>
          </button>
        </div>
      </div>

      <div className="flex gap-5 items-start">
        {/* Feed */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search posts…"
              className="w-full bg-card border border-border rounded-xl pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>

          <div className="flex gap-1 p-1 rounded-xl bg-card border border-border">
            {["All", "Achievements", "Announcements"].map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`flex-1 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors
                  ${activeFilter === tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Shield className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No posts found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={handleLike}
                  onAddComment={handleAddComment}
                  onLikeComment={handleLikeComment}
                  onToggleComments={handleToggleComments}
                  showComments={openComments.has(post.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-60 shrink-0 hidden lg:block sticky top-6">
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-primary shrink-0" />
              <p className="text-foreground font-semibold text-sm">Post Rules</p>
            </div>
            <div className="space-y-2.5">
              {POST_RULES.map((rule, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary/60 mt-0.5 shrink-0" />
                  <p className="text-muted-foreground text-xs leading-relaxed">{rule}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-border flex items-start gap-2">
              <Lock className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-muted-foreground text-xs leading-relaxed">
                Posts are linked to resolved reports only.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}