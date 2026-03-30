"use client";

import { useState, useRef, useEffect } from "react";
import {
  ThumbsUp, Share2, MoreHorizontal, Plus, Search, Shield,
  CheckCircle2, Clock, Lock, ChevronDown, X, Tag, Link2,
  Flame, Bug, Trophy, Rocket, DollarSign, Target,
  SlidersHorizontal, MessageSquare, Send, Megaphone
} from "lucide-react";
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation";


// ─── Types ────────────────────────────────────────────────────────────────────

type BannerType = "announcement" | "general" | "milestone";
type PostType = "achievement" | "announcement" | "general";
type UserRole = "hacker" | "company" | "evaluator" | "admin";

interface Author {
  name: string;
  avatar: string;
  role: UserRole;
  rank?: number;
}

interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
  liked: boolean;
}

interface Post {
  id: string;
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
  images?: string[];

}

interface ResolvedReport {
  id: string;
  title: string;
  severity: string;
  program: string;
  reward: string;
}

const mapPostTypeToBanner = (type: PostType): BannerType => {
  switch (type) {
    case "announcement":
      return "announcement";
    case "general":
      return "general";
    case "achievement":
      return "milestone";
    default:
      return "general";
  }
};
// ─── Banner config ────────────────────────────────────────────────────────────

type BannerMeta = {
  label: string;
  pattern: "dots" | "grid" | "hex" | "circuit" | "wave";
  Icon: React.FC<{ className?: string }>;
};

const BANNER_META: Record<BannerType, BannerMeta> = {
  announcement: { label: "Announcement", pattern: "hex", Icon: Megaphone },
  general:      { label: "Community Update", pattern: "wave", Icon: MessageSquare },
  milestone:    { label: "Milestone", pattern: "circuit", Icon: Trophy },
};
// ─── type Reports ────────────────────────────────────────────────────────────


type Report = {
  id: string;
  title: string;
  companyName: string;
  programName: string;
  rewardPoints: number;
  reputationChange: number;
  date: string;
  severity: string;
  bugType: string;
  status: string;
  isPublic: boolean;
  createdAt: {
    _seconds: number;
    _nanoseconds: number;
  };
  updatedAt: {
    _seconds: number;
    _nanoseconds: number;
  };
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

function CommentItem({ comment, onLike }: { comment: Comment; onLike: (id: string) => void }) {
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
        {/* <div className="flex items-center gap-3 mt-1 pl-1">
          <button
            onClick={() => onLike(comment.id)}
            className={`flex items-center gap-1 text-xs font-semibold transition-colors ${comment.liked ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <ThumbsUp className={`w-3 h-3 ${comment.liked ? "fill-primary" : ""}`} />
            {comment.likes > 0 && <span>{comment.likes}</span>}
            <span className="ml-0.5">Like</span>
          </button>
        </div> */}
      </div>
    </div>
  );
}

// ─── Comment Section ──────────────────────────────────────────────────────────

function CommentSection({ postId, comments, onAddComment, onLikeComment }: {
  postId: string;
  comments: Comment[];
  onAddComment: (postId: string, text: string) => void;
  onLikeComment: (postId: string, commentId: string) => void;
}) {
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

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



const RESOLVED_REPORTS: ResolvedReport[] = [
  { id: "r1", title: "Reflected XSS in Search Function", severity: "High", program: "Google Web App Security", reward: "$3,200" },
  { id: "r2", title: "Open Redirect in Login Redirect URL", severity: "Medium", program: "Google App Security", reward: "$800" },
  { id: "r3", title: "Unauthorized Access to AI Model Metadata", severity: "Critical", program: "Google AI Security", reward: "$12,000" },
  { id: "r4", title: "Info Disclosure on Web Page", severity: "Low", program: "api research", reward: "$200" },
];



const POST_RULES = [
  "Only share fully resolved reports",
  "Never include exploit code or PoC details",
  "Respect program disclosure policies",
  "No duplicate or spam posts",
];



// ─── Severity badge ───────────────────────────────────────────────────────────

function SeverityBadge({ severity }: { severity: string }) {
  const cls =
    severity === "Critical" ? "bg-red-500/10 text-red-400" :
      severity === "High" ? "bg-orange-500/10 text-orange-400" :
        severity === "Medium" ? "bg-yellow-500/10 text-yellow-400" :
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
  onLike: (id: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onLikeComment: (postId: string, commentId: string) => void;
  onToggleComments: (id: string) => void;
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
 {post.images && post.images.length > 0 && (
        <div className="px-4 pb-3">
          <img
            src={post.images[0]}
            alt="post"
            className="rounded-xl border border-border w-full object-cover max-h-80"
          />
        </div>
      )}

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

function CreatePostModal({ onClose, reports, onPostCreated }: { onClose: () => void; reports: Report[]; onPostCreated: () => void; }) {
  const [selectedReport, setSelectedReport] = useState<ResolvedReport | null>(null);
  const [content, setContent] = useState("");
  const [open, setOpen] = useState(false);


const bannerType: BannerType = "milestone";

  const { data: session } = useSession();

  const handleCreatePost = async () => {
    if (!selectedReport || !session?.user?.id) return;

    try {
      const payload = {
        referenceId: selectedReport.id,
        referenceType: "hacker_report",
        title: selectedReport.title,
        description: content,
        type: "achievement",
        tags: [],
        images: [],
      };
      const formData = new FormData();

      formData.append("post", JSON.stringify(payload));

      const res = await fetch("/api/post/createPost", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create post");
      }

      console.log("Post created:", data);
      onPostCreated();
      onClose(); // ✅ works here
    } catch (err) {
      console.error("Error creating post:", err);
    }
  };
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
                {reports.map(r => (
                  <button
                    key={r.id}
                    onClick={() => {
                      const mappedReport: ResolvedReport = {
                        id: String(r.id),
                        title: r.title,
                        severity: r.severity,
                        program: r.programName,
                        reward: `$${r.rewardPoints}`,
                      };

                      setSelectedReport(mappedReport); setOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-3 hover:bg-muted transition-colors border-b border-border last:border-0 text-left gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-foreground text-sm font-medium truncate">{r.title}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{r.programName}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-primary">{r.rewardPoints}</span>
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
              <button disabled={!selectedReport || !content.trim()} onClick={handleCreatePost} className="px-5 py-2 rounded-xl text-sm font-bold bg-primary text-primary-foreground disabled:opacity-40 transition-opacity">Post</button>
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
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeFilter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [search, setSearch] = useState("");
  const [openComments, setOpenComments] = useState<Set<string>>(new Set());
  const [hackerReports, setHackerReports] = useState<Report[]>([]);

  const formatTime = (timestamp: any) => {
    if (!timestamp?._seconds) return "just now";

    const date = new Date(timestamp._seconds * 1000);
    return date.toLocaleString(); // or custom
  };

  // ─── Session Id ────────────────────────────────────────────────────────────

  const router = useRouter();
  const { data: session, status } = useSession()

  const id = session?.user?.id as string
  const currentUserName = session?.user?.name;
  console.log(currentUserName)

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.replace("/auth/login");
      return;
    }

  }, [session, status]);

  const fetchReports = async () => {
    if (!id) return;
    try {
      const res = await fetch(`/api/report/viewReport/viewHackerReports/${id}`);
      const data = await res.json();
      console.log(data);

      const filtered = data.filter((report: Report) => {
        return report.isPublic === true;
      });
      console.log(filtered);

      setHackerReports(filtered);

    } catch (err) {
      console.error("Error fetching reports:", err);
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/post/viewPosts");
      const data = await res.json();
      console.log(data)
      if (!res.ok) throw new Error(data.message);

      // map backend → frontend structure
      const mappedPosts: Post[] = data.posts.map((p: any) => ({
        id: p.postId || p.id,
        author: {
          name: p.userName || "Anonymous",
          avatar: p.userName?.[0] || "A",
          role: "hacker", // or from backend if stored
        },
        type: p.type,
        banner: mapPostTypeToBanner(p.type),
        title: p.title,
        content: p.description,
        tags: p.tags || [],
        reward: p.reward,
        severity: p.severity,
        likes: p.likedBy?.length || 0,
        time: formatTime(p.createdAt),
        liked: id ? p.likedBy?.includes(id) : false,
        saved: false,
        comments: [], // add later from backend
         images: p.images || [],
      }));
      console.log(mappedPosts)
      setPosts(mappedPosts);

      fetchAllComments(mappedPosts);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchPosts();
  }, [id]);


  const handleLike = async (id: string) => {
    // optimistic update
    setPosts(prev =>
      prev.map(p =>
        p.id === id
          ? {
            ...p,
            liked: !p.liked,
            likes: p.liked ? p.likes - 1 : p.likes + 1,
          }
          : p
      )
    );

    try {
      await fetch("/api/post/like/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ postId: id }),
      });
    } catch (err) {
      console.error("Like failed", err);

      // rollback if API fails
      setPosts(prev =>
        prev.map(p =>
          p.id === id
            ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
            : p
        )
      );
    }
  };

  const handleToggleComments = async (id: string) => {
    setOpenComments(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleAddComment = async (postId: string, text: string) => {
    try {
      const res = await fetch("/api/post/createComment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ postId, text }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // ✅ Only update UI AFTER success
      const newComment: Comment = {
        id: data.commentId || Date.now().toString(), // if backend returns id
        author: currentUserName || "You",
        avatar: currentUserName?.[0] || "Y",
        text,
        time: "just now",
        likes: 0,
        liked: false,
      };

      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, comments: [...p.comments, newComment] }
            : p
        )
      );

    } catch (err) {
      console.error("Comment failed:", err);
    }
  };

  const fetchAllComments = async (posts: Post[]) => {
    try {
      const res = await fetch("/api/post/getComments");
      const data = await res.json();

      if (!data.success) return;

      const comments = data.comments;
      console.log("Fetched comments:", comments);
      // 🔥 group comments by postId
      const commentsMap: Record<string, Comment[]> = {};

      comments.forEach((c: any) => {
        const formatted: Comment = {
          id: c.id,
          author: c.userName || "User",
          avatar: c.userName?.charAt(0)?.toUpperCase() || "U",
          text: c.text,
          time: formatTime(c.createdAt),
          likes: c.likes || 0,
          liked: false,
        };

        if (!commentsMap[c.postId]) {
          commentsMap[c.postId] = [];
        }

        commentsMap[c.postId].push(formatted);
      });

      // 🔥 inject into posts
      const updatedPosts = posts.map(p => ({
        ...p,
        comments: commentsMap[p.id] || [],
      }));
      console.log("Posts with comments:", updatedPosts);
      setPosts(updatedPosts);

    } catch (err) {
      console.error("Error fetching all comments:", err);
    }
  };

  const handleLikeComment = (postId: string, commentId: string) => {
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

  const currentUser = session?.user?.name;

  const filtered = posts
    .filter(p => {
      if (activeFilter === "All") return true;
      if (activeFilter === "Achievements") return p.type === "achievement";
      if (activeFilter === "Announcements") return p.type === "announcement";
      if (activeFilter === "My Posts") return p.author.name === currentUser;

      return true;
    })
    .filter(p =>
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.content.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="container p-3 sm:p-4 lg:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {showModal &&
        <CreatePostModal
          onClose={() => setShowModal(false)}
          reports={hackerReports}
          onPostCreated={fetchPosts}
        />}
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
            onClick={async () => {
              await fetchReports();
              setShowModal(true);
            }}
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
            {["All", "Achievements", "Announcements", "My Posts"].map(tab => (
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