'use client';

import { useState, useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import useAutoSave from './hooks/useAutoSave';
import { clearCoverPreferences } from './hooks/useCoverPreferences';
import SettingsModal from './components/SettingsModal';
import { ToastProvider, ToastRegion, useToast, useSaveAlerts } from './components/ToastProvider';
import usePreferences, { PreferencesProvider } from './hooks/usePreferences';
import { preferenceStyles } from './preferences.mjs';
import './settings.css';
import { API_BASE } from './notesApi.mjs';

const mobileQuery = '(max-width: 767px)';
const isMobile = () => window.matchMedia(mobileQuery).matches;
function subscribeViewport(update) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export default function Page() {
  return (
    <PreferencesProvider>
      <ToastProvider><Workspace /></ToastProvider>
    </PreferencesProvider>
  );
}

function Workspace() {
  const { prefs, light } = usePreferences();
  const notify = useToast();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focus, setFocus] = useState(false);
  const [notes, setNotes] = useState([]);
  useSaveAlerts(notes);
  const [selectedId, setSelectedId] = useState(null);
  const activeNote = notes.find((note) => note._id === selectedId) ?? notes[0];
  const activeNoteId = activeNote?._id;
  const autosave = useAutoSave(setNotes, activeNoteId);
  const mobile = useSyncExternalStore(subscribeViewport, isMobile, () => false);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const sidebarOpen = !focus && (mobile ? drawer : !collapsed);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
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
      if (!focus) setCollapsed(false);
    } catch {
      notify('error', 'Could not create the note. Try again.');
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
      clearCoverPreferences(id);
      notify('deletions', 'Note deleted');
      setNotes((prev) => prev.filter((n) => n._id !== id));
      setSelectedId((current) => current === id ? null : current);
    } catch {
      notify('error', 'Could not delete the note. Try again.');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleShortcut = useEffectEvent((event) => {
    if (settingsOpen || event.defaultPrevented || event.isComposing || event.altKey) return;
    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      if (focus) setFocus(false);
      else if (sidebarOpen) toggleSidebar();
      return;
    }
    if (!mod) return;
    let action;
    if (key === ',' && !event.shiftKey) action = () => setSettingsOpen(true);
    if (key === 'f' && event.shiftKey) action = () => setFocus(!focus);
    if (key === 'n' && !event.shiftKey) action = handleCreateNote;
    if (key === 'b' && !event.shiftKey && !focus) action = toggleSidebar;
    if (action) {
      event.preventDefault();
      if (!event.repeat) action();
    }
  });

  useEffect(() => {
    const handleKeyDown = (event) => handleShortcut(event);
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="workspace" data-open={sidebarOpen} data-focus={focus}
      data-theme={light ? 'light' : 'dark'} data-density={prefs.density}
      data-motion={!prefs.reducedMotion} data-animations={prefs.animations}
      style={preferenceStyles(prefs, light)}>
      {settingsOpen ? (
        <SettingsModal onClose={() => setSettingsOpen(false)} notes={notes}
          active={activeNote} unavailable={isLoading || loadFailed} />
      ) : <ToastRegion />}
      {mobile && sidebarOpen && (
        <div className="scrim" aria-hidden="true" onClick={toggleSidebar} />
      )}
      <Sidebar
        onSettings={() => setSettingsOpen(true)}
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
        focus={focus}
        toggleFocus={() => setFocus(!focus)}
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
