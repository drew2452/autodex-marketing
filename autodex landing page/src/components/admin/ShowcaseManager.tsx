import { useState, useEffect, useCallback } from 'react';
import { supabase, supabaseUrl } from '../../utils/supabase/client';
import { publicAnonKey } from '../../utils/supabase/info';
import { buildApiUrl } from '../../utils/api';
import { AdminLogin } from '../AdminLogin';
import { AutoDexLogo } from '../AutoDexLogo';
import {
  Plus, Trash2, Save, ArrowLeft, GripVertical, Video,
  ExternalLink, Eye, EyeOff, Pencil, X, ChevronUp, ChevronDown,
  Youtube, AlertCircle, CheckCircle2, Loader2, LogOut,
  Upload, ImageIcon
} from 'lucide-react';

interface ShowcaseItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

function parseVideoUrl(url: string): { type: 'youtube' | 'vimeo' | 'unknown'; id: string; embedUrl: string } | null {
  if (!url) return null;

  // YouTube patterns
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return { type: 'youtube', id: ytMatch[1], embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }

  // Vimeo patterns — handles vimeo.com/ID, vimeo.com/ID/hash, vimeo.com/channels/.../ID,
  // vimeo.com/groups/.../ID, vimeo.com/manage/videos/ID, player.vimeo.com/video/ID
  const vimeoMatch = url.match(/(?:player\.)?vimeo\.com\/(?:video\/|channels\/[\w]+\/|groups\/[\w]+\/videos\/|manage\/videos\/|album\/\d+\/video\/)?(\d+)/);
  if (vimeoMatch) {
    return { type: 'vimeo', id: vimeoMatch[1], embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  return { type: 'unknown', id: '', embedUrl: url };
}

function VideoPreview({ url }: { url: string }) {
  const parsed = parseVideoUrl(url);
  if (!parsed || !url) {
    return (
      <div className="w-full aspect-video bg-neutral-800 rounded-lg flex items-center justify-center text-white/30">
        <Video className="size-10" />
      </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-lg overflow-hidden bg-black">
      <iframe
        src={parsed.embedUrl}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title="Video preview"
      />
    </div>
  );
}

const emptyItem: Omit<ShowcaseItem, 'id' | 'createdAt' | 'updatedAt'> = {
  title: '',
  description: '',
  videoUrl: '',
  thumbnailUrl: '',
  active: true,
  order: 0,
};

export function ShowcaseManager() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [items, setItems] = useState<ShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<ShowcaseItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const apiUrl = (path: string) => buildApiUrl(supabaseUrl, path);

  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`,
  }), [accessToken]);

  // Check for existing session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.access_token) {
        setAccessToken(session.access_token);
      } else {
        setLoading(false);
      }
    });
  }, []);

  // Fetch showcase items
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl('/showcase'), {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` },
      });
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
      }
    } catch (err) {
      console.error('Error fetching showcase items:', err);
      setMessage({ type: 'error', text: 'Failed to load showcase items' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (accessToken) fetchItems();
  }, [accessToken, fetchItems]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleSave = async () => {
    if (!editingItem) return;
    if (!editingItem.title.trim()) {
      showMessage('error', 'Title is required');
      return;
    }
    if (!editingItem.videoUrl.trim()) {
      showMessage('error', 'Video URL is required');
      return;
    }

    setSaving(true);
    try {
      const url = isNew ? apiUrl('/showcase') : apiUrl(`/showcase/${editingItem.id}`);
      const method = isNew ? 'POST' : 'PUT';

      // Auto-generate thumbnail from YouTube if not set
      let thumbnailUrl = editingItem.thumbnailUrl;
      if (!thumbnailUrl) {
        const parsed = parseVideoUrl(editingItem.videoUrl);
        if (parsed?.type === 'youtube') {
          thumbnailUrl = `https://img.youtube.com/vi/${parsed.id}/maxresdefault.jpg`;
        }
      }

      const body = {
        ...editingItem,
        thumbnailUrl,
        order: isNew ? items.length : editingItem.order,
      };

      const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(body) });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save');
      }

      showMessage('success', isNew ? 'Showcase item created!' : 'Showcase item updated!');
      setEditingItem(null);
      setIsNew(false);
      await fetchItems();
    } catch (err: any) {
      console.error('Error saving showcase item:', err);
      showMessage('error', err.message || 'Failed to save showcase item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this showcase item?')) return;
    try {
      const res = await fetch(apiUrl(`/showcase/${id}`), { method: 'DELETE', headers: headers() });
      if (!res.ok) throw new Error('Failed to delete');
      showMessage('success', 'Showcase item deleted');
      await fetchItems();
    } catch (err: any) {
      showMessage('error', err.message || 'Failed to delete');
    }
  };

  const handleMoveUp = async (index: number) => {
    if (index === 0) return;
    const newItems = [...items];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    setItems(newItems);
    try {
      await fetch(apiUrl('/showcase-reorder'), {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({ orderedIds: newItems.map(i => i.id) }),
      });
    } catch (err) {
      console.error('Reorder error:', err);
    }
  };

  const handleMoveDown = async (index: number) => {
    if (index === items.length - 1) return;
    const newItems = [...items];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    setItems(newItems);
    try {
      await fetch(apiUrl('/showcase-reorder'), {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({ orderedIds: newItems.map(i => i.id) }),
      });
    } catch (err) {
      console.error('Reorder error:', err);
    }
  };

  const handleToggleActive = async (item: ShowcaseItem) => {
    try {
      await fetch(apiUrl(`/showcase/${item.id}`), {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({ active: !item.active }),
      });
      await fetchItems();
    } catch (err) {
      console.error('Toggle error:', err);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAccessToken(null);
    setItems([]);
  };

  if (!accessToken) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <AutoDexLogo className="h-12 w-auto mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white">Showcase Manager</h1>
            <p className="text-white/50 mt-1">Sign in to manage your landing page videos</p>
          </div>
          <AdminLogin
            onLoginSuccess={(token) => setAccessToken(token)}
            onBack={() => window.location.href = '/'}
          />
        </div>
      </div>
    );
  }

  // Editing modal
  if (editingItem) {
    const parsed = parseVideoUrl(editingItem.videoUrl);
    return (
      <div className="min-h-screen bg-neutral-950 text-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => { setEditingItem(null); setIsNew(false); }}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="size-5" />
            </button>
            <h1 className="text-2xl font-bold">{isNew ? 'Add Showcase Video' : 'Edit Showcase Video'}</h1>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Title *</label>
                <input
                  type="text"
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g., 2025 Mercedes-Benz S 580 Tour"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/25"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Description</label>
                <textarea
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  placeholder="A brief description of this video showcase..."
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/25 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  Video URL * <span className="text-white/40">(YouTube or Vimeo)</span>
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={editingItem.videoUrl}
                    onChange={(e) => setEditingItem({ ...editingItem, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 pr-12 text-white placeholder-white/30 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/25"
                  />
                  {parsed && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {parsed.type === 'youtube' && <Youtube className="size-5 text-red-500" />}
                      {parsed.type === 'vimeo' && <Video className="size-5 text-blue-400" />}
                      {parsed.type === 'unknown' && <AlertCircle className="size-5 text-yellow-500" />}
                    </div>
                  )}
                </div>
                {parsed?.type === 'youtube' && (
                  <p className="text-green-400/70 text-xs mt-1.5 flex items-center gap-1">
                    <CheckCircle2 className="size-3" /> YouTube video detected — thumbnail will auto-generate
                  </p>
                )}
                {parsed?.type === 'vimeo' && (
                  <p className="text-blue-400/70 text-xs mt-1.5 flex items-center gap-1">
                    <CheckCircle2 className="size-3" /> Vimeo video detected
                  </p>
                )}
                {parsed?.type === 'unknown' && editingItem.videoUrl && (
                  <p className="text-yellow-400/70 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle className="size-3" /> URL format not recognized — please use a YouTube or Vimeo link
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  Custom Thumbnail <span className="text-white/40">(optional — auto-generated for YouTube)</span>
                </label>

                {/* Current thumbnail preview with remove button */}
                {editingItem.thumbnailUrl && (
                  <div className="relative group">
                    <img
                      src={editingItem.thumbnailUrl}
                      alt="Current thumbnail"
                      className="w-full aspect-video object-cover rounded-lg border border-white/10"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-3">
                      <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors cursor-pointer">
                        <Upload className="size-4" />
                        Replace
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                          className="sr-only"
                          disabled={uploadingThumbnail}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 10 * 1024 * 1024) { showMessage('error', 'File too large. Max 10MB.'); return; }
                            setUploadingThumbnail(true);
                            try {
                              const formData = new FormData();
                              formData.append('file', file);
                              const res = await fetch(apiUrl('/upload-image'), { method: 'POST', headers: { 'Authorization': `Bearer ${accessToken}` }, body: formData });
                              const data = await res.json();
                              if (!res.ok) throw new Error(data.error || 'Upload failed');
                              setEditingItem({ ...editingItem, thumbnailUrl: data.url });
                              showMessage('success', 'Thumbnail replaced!');
                            } catch (err: any) { console.error('Upload error:', err); showMessage('error', err.message || 'Upload failed'); }
                            finally { setUploadingThumbnail(false); e.target.value = ''; }
                          }}
                        />
                      </label>
                      <button
                        onClick={() => setEditingItem({ ...editingItem, thumbnailUrl: '' })}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-sm font-medium transition-colors"
                      >
                        <Trash2 className="size-4" />
                        Remove
                      </button>
                    </div>
                    <div className="absolute top-2 right-2 bg-green-500/20 border border-green-500/30 rounded-md px-2 py-0.5">
                      <span className="text-green-400 text-xs font-medium flex items-center gap-1">
                        <CheckCircle2 className="size-3" /> Custom
                      </span>
                    </div>
                  </div>
                )}

                {/* Upload drop zone */}
                {!editingItem.thumbnailUrl && (
                  <label
                    className={`relative flex flex-col items-center justify-center w-full aspect-video rounded-lg border-2 border-dashed cursor-pointer transition-all ${
                      uploadingThumbnail
                        ? 'border-red-500/40 bg-red-500/5'
                        : 'border-white/10 bg-white/[0.02] hover:border-red-500/30 hover:bg-white/[0.04]'
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                      className="sr-only"
                      disabled={uploadingThumbnail}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 10 * 1024 * 1024) { showMessage('error', 'File too large. Maximum size is 10MB.'); return; }
                        setUploadingThumbnail(true);
                        try {
                          const formData = new FormData();
                          formData.append('file', file);
                          const res = await fetch(apiUrl('/upload-image'), {
                            method: 'POST',
                            headers: { 'Authorization': `Bearer ${accessToken}` },
                            body: formData,
                          });
                          const data = await res.json();
                          if (!res.ok) throw new Error(data.error || 'Upload failed');
                          setEditingItem({ ...editingItem, thumbnailUrl: data.url });
                          showMessage('success', 'Thumbnail uploaded!');
                        } catch (err: any) {
                          console.error('Thumbnail upload error:', err);
                          showMessage('error', err.message || 'Failed to upload thumbnail');
                        } finally {
                          setUploadingThumbnail(false);
                          e.target.value = '';
                        }
                      }}
                    />
                    {uploadingThumbnail ? (
                      <>
                        <Loader2 className="size-8 text-red-500 animate-spin mb-3" />
                        <span className="text-sm text-white/50">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                          <Upload className="size-6 text-white/40" />
                        </div>
                        <span className="text-sm font-medium text-white/60">Click to upload a thumbnail</span>
                        <span className="text-xs text-white/30 mt-1">JPG, PNG, WebP, or GIF — max 10MB</span>
                      </>
                    )}
                  </label>
                )}

                {/* Paste URL fallback */}
                {!editingItem.thumbnailUrl && !uploadingThumbnail && (
                  <div className="mt-3">
                    <details className="group">
                      <summary className="text-xs text-white/30 cursor-pointer hover:text-white/50 transition-colors select-none">
                        Or paste an image URL instead
                      </summary>
                      <input
                        type="url"
                        onChange={(e) => {
                          if (e.target.value.trim()) {
                            setEditingItem({ ...editingItem, thumbnailUrl: e.target.value.trim() });
                          }
                        }}
                        placeholder="https://..."
                        className="w-full mt-2 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/25"
                      />
                    </details>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setEditingItem({ ...editingItem, active: !editingItem.active })}
                  className={`relative w-11 h-6 rounded-full transition-colors ${editingItem.active ? 'bg-red-600' : 'bg-white/20'}`}
                >
                  <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${editingItem.active ? 'translate-x-5' : ''}`} />
                </button>
                <span className="text-sm text-white/70">Visible on landing page</span>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => { setEditingItem(null); setIsNew(false); }}
                  className="px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-white/70"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Preview */}
            <div>
              <h3 className="text-sm font-medium text-white/70 mb-3">Video Preview</h3>
              <VideoPreview url={editingItem.videoUrl} />
              {!editingItem.thumbnailUrl && parsed?.type === 'youtube' && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-white/70 mb-3">Auto-generated Thumbnail</h3>
                  <img
                    src={`https://img.youtube.com/vi/${parsed.id}/maxresdefault.jpg`}
                    alt="Auto thumbnail"
                    className="w-full aspect-video object-cover rounded-lg border border-white/10"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main list view
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <a href="/" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <ArrowLeft className="size-5" />
            </a>
            <div>
              <h1 className="text-2xl font-bold">Showcase Manager</h1>
              <p className="text-white/50 text-sm">Manage the videos displayed on your landing page</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70"
            >
              <ExternalLink className="size-4" /> View Landing Page
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70"
            >
              <LogOut className="size-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 px-4 py-3 rounded-lg flex items-center gap-2 text-sm ${
            message.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
            {message.text}
          </div>
        )}

        {/* Add button */}
        <button
          onClick={() => {
            setEditingItem({ ...emptyItem, id: '', createdAt: '', updatedAt: '' } as ShowcaseItem);
            setIsNew(true);
          }}
          className="w-full mb-6 flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-dashed border-white/10 hover:border-red-600/30 hover:bg-red-600/5 transition-colors text-white/50 hover:text-red-400"
        >
          <Plus className="size-5" />
          Add Showcase Video
        </button>

        {/* Items list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-8 animate-spin text-red-500" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <Video className="size-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white/50 mb-2">No showcase videos yet</h3>
            <p className="text-sm">Add your first vehicle tour video to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => {
              const parsed = parseVideoUrl(item.videoUrl);
              const thumb = item.thumbnailUrl ||
                (parsed?.type === 'youtube' ? `https://img.youtube.com/vi/${parsed.id}/mqdefault.jpg` : '');

              return (
                <div
                  key={item.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                    item.active
                      ? 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      : 'bg-white/[0.01] border-white/5 opacity-60'
                  }`}
                >
                  {/* Reorder buttons */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="p-1 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                    <button
                      onClick={() => handleMoveDown(index)}
                      disabled={index === items.length - 1}
                      className="p-1 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                  </div>

                  {/* Thumbnail */}
                  <div className="w-32 h-20 rounded-lg overflow-hidden bg-neutral-800 flex-shrink-0">
                    {thumb ? (
                      <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/20">
                        <Video className="size-8" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate">{item.title}</h3>
                    {item.description && (
                      <p className="text-white/40 text-sm line-clamp-1 mt-0.5">{item.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      {parsed?.type === 'youtube' && (
                        <span className="text-xs text-red-400 flex items-center gap-1">
                          <Youtube className="size-3" /> YouTube
                        </span>
                      )}
                      {parsed?.type === 'vimeo' && (
                        <span className="text-xs text-blue-400 flex items-center gap-1">
                          <Video className="size-3" /> Vimeo
                        </span>
                      )}
                      <span className={`text-xs ${item.active ? 'text-green-400' : 'text-white/30'}`}>
                        {item.active ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleToggleActive(item)}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                      title={item.active ? 'Hide from landing page' : 'Show on landing page'}
                    >
                      {item.active ? <Eye className="size-4 text-green-400" /> : <EyeOff className="size-4 text-white/30" />}
                    </button>
                    <button
                      onClick={() => { setEditingItem(item); setIsNew(false); }}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="size-4 text-white/50" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="size-4 text-red-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Help text */}
        <div className="mt-10 p-6 rounded-xl bg-white/[0.02] border border-white/5">
          <h3 className="text-sm font-semibold text-white/70 mb-3">How to add videos</h3>
          <ol className="text-sm text-white/40 space-y-2 list-decimal list-inside">
            <li>Upload your vehicle tour video to <strong className="text-white/60">YouTube</strong> or <strong className="text-white/60">Vimeo</strong></li>
            <li>Copy the video URL (e.g., <code className="text-red-400/70 bg-red-400/5 px-1.5 py-0.5 rounded">https://youtube.com/watch?v=abc123</code>)</li>
            <li>Click <strong className="text-white/60">"Add Showcase Video"</strong> above and paste the URL</li>
            <li>Add a title and optional description, then save</li>
            <li>Use the arrows to reorder, or the eye icon to show/hide items</li>
          </ol>
        </div>
      </div>
    </div>
  );
}