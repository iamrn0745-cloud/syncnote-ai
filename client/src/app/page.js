'use client';

import { useState, useEffect, useEffectEvent, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';

const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const API_BASE = `${API_ORIGIN.replace(/\/+$/, '')}/api/notes`;

export default function Workspace() {
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const titleRef = useRef(null);
  const contentRef = useRef(null);

  const setActiveNote = (note) => {
    setActiveNoteId(note._id);
    setTitle(note.title || '');
    setContent(note.content || '');
    setHasUnsavedChanges(false);
  };

  const onNotesLoaded = useEffectEvent((data) => {
    // A note may have been created while the initial request was in flight.
    const localIds = new Set(notes.map((note) => note._id));
    setNotes([...notes, ...data.filter((note) => !localIds.has(note._id))]);
    if (!activeNoteId && data.length) setActiveNote(data[0]);
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function fetchNotes() {
      try {
        const res = await fetch(API_BASE, { signal });
        if (!res.ok) throw new Error('Failed to fetch notes');
        const data = await res.json();
        if (!signal.aborted) onNotesLoaded(data);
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
    setIsCreating(true);
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled Note', content: '' }),
      });
      if (!res.ok) throw new Error('Failed to create note');
      const newNote = await res.json();
      setNotes((prev) => [newNote, ...prev.filter((n) => n._id !== newNote._id)]);
      setActiveNote(newNote);
      setIsSidebarCollapsed(false);
      setTimeout(() => titleRef.current?.focus(), 50);
    } catch (err) {
      console.error('Create note error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteNote = async (id) => {
    setIsDeleting(id);
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete note');
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNoteId === id) {
        const remaining = notes.filter((n) => n._id !== id);
        if (remaining.length > 0) {
          setActiveNote(remaining[0]);
        } else {
          setActiveNoteId(null);
          setTitle('');
          setContent('');
          setHasUnsavedChanges(false);
        }
      }
    } catch (err) {
      console.error('Delete note error:', err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value || 'Untitled Note';
    setTitle(newTitle);
    setHasUnsavedChanges(true);
    clearTimeout(titleRef.current?.dataset.saveTimer);
    titleRef.current.dataset.saveTimer = setTimeout(
      () => saveActiveNote(newTitle, content),
      800,
    );
  };

  const handleContentChange = (e) => {
    const newContent = e.target.value;
    setContent(newContent);
    setHasUnsavedChanges(true);
    clearTimeout(contentRef.current?.dataset.saveTimer);
    contentRef.current.dataset.saveTimer = setTimeout(
      () => saveActiveNote(title, newContent),
      800,
    );
  };

  const saveActiveNote = async (newTitle, newContent) => {
    if (!activeNoteId) return;
    try {
      const res = await fetch(`${API_BASE}/${activeNoteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      if (!res.ok) throw new Error('Failed to save note');
      const updated = await res.json();
      setNotes((prev) =>
        prev.map((n) => (n._id === activeNoteId ? updated : n)),
      );
      setHasUnsavedChanges(false);
    } catch (err) {
      console.error('Save note error:', err);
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
        hasUnsavedChanges={hasUnsavedChanges}
        titleRef={titleRef}
        contentRef={contentRef}
        title={title}
        content={content}
        handleTitleChange={handleTitleChange}
        handleContentChange={handleContentChange}
        setContent={setContent}
        handleCreateNote={handleCreateNote}
        isCreating={isCreating}
      />
    </div>
  );
}
