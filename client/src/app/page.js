'use client';

import { useState, useEffect, useEffectEvent, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import useAutoSave from './hooks/useAutoSave';
import { API_BASE } from './notesApi.mjs';

export default function Workspace() {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const activeNote = notes.find((note) => note._id === selectedId) ?? notes[0];
  const activeNoteId = activeNote?._id;
  const autosave = useAutoSave(setNotes, activeNoteId);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const titleRef = useRef(null);
  const contentRef = useRef(null);
  const focusAfterCreate = useRef(null);

  const setActiveNote = (note) => setSelectedId(note._id);

  useEffect(() => {
    if (activeNoteId && focusAfterCreate.current === activeNoteId) {
      titleRef.current?.focus();
      focusAfterCreate.current = null;
    }
  }, [activeNoteId]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function fetchNotes() {
      try {
        const res = await fetch(API_BASE, { signal });
        if (!res.ok) throw new Error('Failed to fetch notes');
        const data = await res.json();
        if (signal.aborted) return;
        setNotes((current) => {
          const localIds = new Set(current.map((note) => note._id));
          return [...current, ...data.filter((note) => !localIds.has(note._id))];
        });
      } catch (err) {
        if (!signal.aborted) console.error('Fetch notes error:', err);
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }

    fetchNotes();
    return () => controller.abort();
  }, []);

  const handleCreateNote = async () => {
    if (isCreating) return;
    autosave.flush();
    setIsCreating(true);
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled Note', content: '' }),
      });
      if (!res.ok) throw new Error('Failed to create note');
      const newNote = await res.json();
      focusAfterCreate.current = newNote._id;
      setNotes((prev) => [newNote, ...prev.filter((n) => n._id !== newNote._id)]);
      setActiveNote(newNote);
      setIsSidebarCollapsed(false);
    } catch (err) {
      console.error('Create note error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteNote = async (id) => {
    setIsDeleting(id);
    try {
      await autosave.remove(id, async () => {
        const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete note');
      });
      setNotes((prev) => prev.filter((n) => n._id !== id));
      setSelectedId((current) => current === id ? null : current);
    } catch (err) {
      console.error('Delete note error:', err);
    } finally {
      setIsDeleting(null);
    }
  };

  const onCreateShortcut = useEffectEvent(() => handleCreateNote());

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        onCreateShortcut();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        setIsSidebarCollapsed((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSidebarCollapsed(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors duration-200">
      <style jsx global>{`
        * {
          scrollbar-width: thin;
          scrollbar-color: theme('colors.neutral.300') transparent;
        }
        *::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        *::-webkit-scrollbar-track {
          background: transparent;
        }
        *::-webkit-scrollbar-thumb {
          background: theme('colors.neutral.300');
          border-radius: 3px;
          border: 2px solid transparent;
          background-clip: content-box;
        }
        *::-webkit-scrollbar-thumb:hover {
          background: theme('colors.neutral.400');
        }
        .dark *::-webkit-scrollbar-thumb {
          background: theme('colors.neutral.600');
        }
        .dark *::-webkit-scrollbar-thumb:hover {
          background: theme('colors.neutral.500');
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-8px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes pulseSoft {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        .animate-slide-in {
          animation: slideIn 0.25s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
        .animate-pulse-soft {
          animation: pulseSoft 1.5s ease-in-out infinite;
        }
        .focus-ring:focus-visible {
          outline: none;
          box-shadow:
            0 0 0 2px theme('colors.blue.500'),
            0 0 0 4px theme('colors.white');
        }
        .dark .focus-ring:focus-visible {
          box-shadow:
            0 0 0 2px theme('colors.blue.500'),
            0 0 0 4px theme('colors.neutral.900');
        }
        .text-balance {
          text-wrap: balance;
        }
      `}</style>

      <Sidebar
        notes={notes}
        activeNoteId={activeNoteId}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        isCreating={isCreating}
        isDeleting={isDeleting}
        isLoading={isLoading}
        setActiveNote={setActiveNote}
        handleCreateNote={handleCreateNote}
        handleDeleteNote={handleDeleteNote}
      />
      <Editor
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        activeNoteId={activeNoteId}
        saveStatus={activeNote?.saveStatus ?? 'saved'}
        onRetry={autosave.retry}
        deleting={isDeleting === activeNoteId}
        titleRef={titleRef}
        contentRef={contentRef}
        title={activeNote?.title ?? ''}
        content={activeNote?.content ?? ''}
        handleTitleChange={(title) => autosave.edit(activeNote, { title })}
        handleContentChange={(content) => autosave.edit(activeNote, { content })}
        handleCreateNote={handleCreateNote}
        isCreating={isCreating}
      />
    </div>
  );
}
