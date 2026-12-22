import { useState, useMemo } from 'react';
import { Search, Plus, Trash2, StickyNote, Code2, Edit3 } from 'lucide-react';
import { PersonalNote } from '../types';
import { TOPIC_BY_ID } from '../data/curriculum';

interface NotesViewProps {
  notes: PersonalNote[];
  onAddNote: (note: Omit<PersonalNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (id: string, patch: Partial<PersonalNote>) => void;
  onDeleteNote: (id: string) => void;
  onOpenTopic: (topicId: string) => void;
}

export function NotesView({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onOpenTopic,
}: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [snippet, setSnippet] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.codeSnippet ?? '').toLowerCase().includes(q)
    );
  }, [notes, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editingId) {
      onUpdateNote(editingId, {
        title: title.trim(),
        content: content.trim(),
        codeSnippet: snippet.trim() || undefined,
      });
      setEditingId(null);
    } else {
      onAddNote({
        title: title.trim(),
        content: content.trim(),
        codeSnippet: snippet.trim() || undefined,
        tags: [],
      });
    }
    setTitle('');
    setContent('');
    setSnippet('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Note Editor */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3 h-fit"
      >
        <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-indigo-400" />
          {editingId ? 'Edit Note' : 'New Note / Snippet'}
        </h3>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="w-full px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder="Key concept, mental model, or reminder..."
          className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
        />
        <textarea
          value={snippet}
          onChange={(e) => setSnippet(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="Optional Python code snippet..."
          className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-mono text-zinc-100"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> {editingId ? 'Save Changes' : 'Save Note'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
                setSnippet('');
              }}
              className="px-3 py-2 rounded-lg text-xs border border-zinc-700 bg-zinc-800 text-zinc-200 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Notes List */}
      <div className="lg:col-span-2 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search personal notes and code snippets..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-800 bg-zinc-900/70 text-xs text-zinc-100"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-xs text-zinc-400">
            No notes yet. Save takeaways or reusable Python snippets on the left.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => {
              const linkedTopic = n.topicId ? TOPIC_BY_ID[n.topicId] : null;
              return (
                <div
                  key={n.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-100">{n.title}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                        <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                        {linkedTopic && (
                          <button
                            type="button"
                            onClick={() => onOpenTopic(linkedTopic.id)}
                            className="text-indigo-400 hover:underline cursor-pointer"
                          >
                            {linkedTopic.title}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(n.id);
                          setTitle(n.title);
                          setContent(n.content);
                          setSnippet(n.codeSnippet ?? '');
                        }}
                        className="p-1 text-zinc-400 hover:text-indigo-300 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        className="p-1 text-zinc-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {n.content}
                  </p>
                  {n.codeSnippet && (
                    <pre className="p-3 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                      <code className="flex items-center gap-1 text-[10px] text-zinc-500 mb-1">
                        <Code2 className="w-3 h-3" /> Snippet
                      </code>
                      <code>{n.codeSnippet}</code>
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
