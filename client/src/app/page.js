'use client';

import { useState, useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import useAutoSave from './hooks/useAutoSave';
import { clearCoverPreferences } from './hooks/useCoverPreferences';
import { API_BASE } from './notesApi.mjs';

const mobileQuery = '(max-width: 767px)';
const isMobile = () => window.matchMedia(mobileQuery).matches;
function subscribeViewport(update) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export default function Workspace() {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const activeNote = notes.find((note) => note._id === selectedId) ?? notes[0];
  const activeNoteId = activeNote?._id;
  const autosave = useAutoSave(setNotes, activeNoteId);
  const mobile = useSyncExternalStore(subscribeViewport, isMobile, () => false);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const sidebarOpen = mobile ? drawer : !collapsed;
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [actionError, setActionError] = useState('');
  const openRef = useRef(null);
  const closeRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const titleRef = useRef(null);
  const contentRef = useRef(null);
  const focusAfterCreate = useRef(null);

  function setActiveNote(note) {
    setSelectedId(note._id);
    setDrawer(false);
    if (mobile && !focusAfterCreate.current) {
      requestAnimationFrame(() => openRef.current?.focus());
    }
  }

  function toggleSidebar() {
    if (mobile) setDrawer(!drawer);
    else setCollapsed(!collapsed);
    const target = sidebarOpen ? openRef : closeRef;
    requestAnimationFrame(() => target.current?.focus());
  }

  function retryLoad() {
    setLoadFailed(false);
    setIsLoading(true);
    setAttempt((value) => value + 1);
  }

  useEffect(() => {
    if (!actionError) return;
    const timeout = setTimeout(() => setActionError(''), 5000);
    return () => clearTimeout(timeout);
  }, [actionError]);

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
      } catch {
        if (!signal.aborted) setLoadFailed(true);
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }

    fetchNotes();
    return () => controller.abort();
  }, [attempt]);

  const handleCreateNote = async () => {
    if (isCreating) return;
    setActionError('');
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
      setCollapsed(false);
    } catch {
      setActionError('Could not create the note. Try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteNote = async (id) => {
    setActionError('');
    setIsDeleting(id);
    try {
      await autosave.remove(id, async () => {
        const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete note');
      });
      clearCoverPreferences(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      setSelectedId((current) => current === id ? null : current);
    } catch {
      setActionError('Could not delete the note. Try again.');
    } finally {
      setIsDeleting(null);
    }
  };

  const onToggle = useEffectEvent((escape) => {
    if (!escape || sidebarOpen) toggleSidebar();
  });
  const onCreateShortcut = useEffectEvent(() => handleCreateNote());

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        onCreateShortcut();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        onToggle(false);
      }
      if (e.key === 'Escape') {
        onToggle(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="workspace" data-open={sidebarOpen}>
      {mobile && sidebarOpen && (
        <div className="scrim" aria-hidden="true" onClick={toggleSidebar} />
      )}
      {actionError && <div className="action-error" role="alert">{actionError}</div>}
      <Sidebar
        closeRef={closeRef}
        loadFailed={loadFailed}
        retryLoad={retryLoad}
        notes={notes}
        activeNoteId={activeNoteId}
        open={sidebarOpen}
        mobile={mobile}
        toggleSidebar={toggleSidebar}
        isCreating={isCreating}
        isDeleting={isDeleting}
        isLoading={isLoading}
        setActiveNote={setActiveNote}
        handleCreateNote={handleCreateNote}
        handleDeleteNote={handleDeleteNote}
      />
      <Editor
        open={sidebarOpen}
        mobile={mobile}
        openRef={openRef}
        toggleSidebar={toggleSidebar}
        isLoading={isLoading}
        loadFailed={loadFailed}
        retryLoad={retryLoad}
        createdAt={activeNote?.createdAt}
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
