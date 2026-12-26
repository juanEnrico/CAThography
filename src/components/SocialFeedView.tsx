import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import {
  Heart,
  MessageCircle,
  Share2,
  Sparkles,
  Camera,
  Send,
  PlusCircle,
  Check,
} from 'lucide-react';

export const SocialFeedView: React.FC = () => {
  const {
    socialPosts,
    likeSocialPost,
    addSocialComment,
    addSocialPost,
    currentUser,
    isStaff,
    loginWithGoogle,
    cats,
    setSelectedCatId,
    setActiveView,
  } = useApp();

  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);

  // New post modal state (for authenticated staff only)
  const [showNewPostModal, setShowNewPostModal] = useState<boolean>(false);
  const [newPostCaption, setNewPostCaption] = useState<string>('');
  const [newPostImageUrl, setNewPostImageUrl] = useState<string>('');
  const [newPostCatId, setNewPostCatId] = useState<string>('');

  const handleCommentChange = (postId: string, text: string) => {
    setCommentInputs((prev) => ({ ...prev, [postId]: text }));
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId];
    if (text && text.trim()) {
      addSocialComment(postId, text);
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostCaption.trim() || !currentUser || !isStaff) return;

    addSocialPost({
      author: currentUser.name,
      handle: `@cathography`,
      caption: newPostCaption,
      imageUrl:
        newPostImageUrl.trim() ||
        'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=80',
      tags: ['#CAThography', '#CAThographyCatCabin', '#CatRescuePH', '#LaoagCity'],
      relatedCatId: newPostCatId || undefined,
    });

    setNewPostCaption('');
    setNewPostImageUrl('');
    setNewPostCatId('');
    setShowNewPostModal(false);
  };

  return (
    <section className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E8DFD8]">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#C45A2C] uppercase tracking-wider">
              <span>CAThography Cat Cabin</span>
              <span aria-hidden="true">·</span>
              <span>Laoag City, Ilocos Norte</span>
            </div>
            <h2 className="font-serif-brand text-3xl sm:text-4xl font-bold text-[#281B15] tracking-tight">
              Cat Cabin Dispatches & Daily Updates
            </h2>
            <p className="text-sm text-[#6B5C52]">
              Daily snapshots and rescue milestones from our cage-free Cat Cabin—started from taking pictures of our own cats and now advocating for stray rescues and spay/neuter (kapon) across Ilocos Norte.
            </p>
          </div>

          {/* Post button visible only to authenticated Admin / Volunteer / Moderator */}
          {isStaff && currentUser && (
            <button
              onClick={() => setShowNewPostModal(true)}
              className="px-4 py-2.5 bg-[#2A1B14] hover:bg-[#C45A2C] text-[#FAF7F2] text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4 text-[#F59E0B]" />
              <span>Post Dispatch ({currentUser.role})</span>
            </button>
          )}
        </div>

        {/* Feed Posts */}
        <div className="space-y-8">
          {socialPosts.map((post) => (
            <article
              key={post.id}
              className="bg-[#FFFDFB] rounded-2xl border border-[#E8DFD8] shadow-sm overflow-hidden"
            >
              {/* Post Header */}
              <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#F0E8E0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#EAE2D7] overflow-hidden flex items-center justify-center font-serif-brand font-bold text-[#281B15] text-sm">
                    {post.author[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#281B15] flex items-center gap-1.5">
                      {post.author}
                      <span className="text-[10px] text-[#C45A2C] font-mono bg-[#FAF0E6] px-1.5 py-0.2 rounded">
                        CAThography
                      </span>
                    </p>
                    <p className="text-xs text-[#7A6B62]">
                      {post.handle} · {post.date}
                    </p>
                  </div>
                </div>

                {post.relatedCatId && (
                  <button
                    onClick={() => {
                      if (post.relatedCatId) {
                        setSelectedCatId(post.relatedCatId);
                        setActiveView('cats');
                      }
                    }}
                    className="text-xs text-[#C45A2C] font-semibold hover:underline flex items-center gap-1"
                  >
                    <Heart className="w-3.5 h-3.5 fill-[#C45A2C]" />
                    <span>View Cat Profile</span>
                  </button>
                )}
              </div>

              {/* Main Photo */}
              <div className="relative aspect-[4/3] bg-[#241913] overflow-hidden">
                <img
                  src={post.imageUrl}
                  alt={post.caption.slice(0, 40)}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Post Caption & Actions */}
              <div className="p-5 sm:p-6 space-y-4">
                {/* Actions Row */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-5">
                    <button
                      onClick={() => likeSocialPost(post.id)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#281B15] hover:text-[#C45A2C] transition-colors"
                    >
                      <Heart
                        className={`w-5 h-5 transition-transform active:scale-125 ${
                          post.likedByMe ? 'text-[#C45A2C] fill-[#C45A2C]' : 'text-[#5C4D43]'
                        }`}
                      />
                      <span className="tabular-nums">{post.likes}</span>
                    </button>

                    <button
                      onClick={() =>
                        setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)
                      }
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#5C4D43] hover:text-[#281B15] transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span className="tabular-nums">{post.commentsCount} comments</span>
                    </button>
                  </div>

                  <span className="text-xs text-[#8C7D73]">Sanctuary Photo Update</span>
                </div>

                {/* Caption Prose */}
                <p className="text-sm text-[#3E3027] leading-relaxed whitespace-pre-line">
                  {post.caption}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 pt-1 text-xs text-[#8C7D73]">
                  {post.tags.map((tag) => (
                    <span key={tag} className="hover:text-[#C45A2C] cursor-pointer">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Expandable Comments Drawer */}
                <div className="pt-4 border-t border-[#F0E8E0] space-y-3">
                  {post.comments.length > 0 && (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-2">
                      {post.comments.map((c) => (
                        <div key={c.id} className="text-xs p-2 bg-[#FAF7F2] rounded-lg space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#281B15]">{c.author}</span>
                            <span className="text-[10px] text-[#8C7D73]">{c.time}</span>
                          </div>
                          <p className="text-[#5C4D43]">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input */}
                  {currentUser ? (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        placeholder={`Comment as ${currentUser.name}...`}
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => handleCommentChange(post.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommentSubmit(post.id);
                        }}
                        className="flex-1 px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C] text-[#281B15]"
                      />
                      <button
                        onClick={() => handleCommentSubmit(post.id)}
                        className="px-3.5 py-2 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1 px-3 py-2 bg-[#FAF7F2] border border-[#E8DFD8] rounded-lg">
                      <span className="text-xs text-[#7A6B62]">Sign in with Google to like or leave a comment.</span>
                      <button
                        onClick={loginWithGoogle}
                        className="px-3 py-1.5 bg-[#2A1B14] hover:bg-[#C45A2C] text-white text-xs font-semibold rounded-md transition-colors shrink-0"
                      >
                        Sign In
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Modal: Create New Social Post */}
        {showNewPostModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-lg p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E8DFD8] pb-3">
                <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
                  Publish Rescue Photo Update
                </h3>
                <button
                  onClick={() => setShowNewPostModal(false)}
                  className="text-[#7A6B62] hover:text-[#281B15] text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#281B15]">
                    Dispatch Story / Caption
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Share a photo moment with the cats, a rescue milestone, or a veterinary update..."
                    value={newPostCaption}
                    onChange={(e) => setNewPostCaption(e.target.value)}
                    className="w-full p-3 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#281B15]">
                    Photo Image URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newPostImageUrl}
                    onChange={(e) => setNewPostImageUrl(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#281B15]">
                    Tag a Rescue Cat (optional)
                  </label>
                  <select
                    value={newPostCatId}
                    onChange={(e) => setNewPostCatId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                  >
                    <option value="">None (General cat & rescue update)</option>
                    {cats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.breed})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Publish to Social Feed</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
