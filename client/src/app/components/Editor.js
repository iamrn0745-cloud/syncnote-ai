import {
  CalendarDays, ChevronRight, CloudCheck, CloudOff, FilePenLine, FolderOpen,
  LoaderCircle, PanelLeftOpen, Plus, Maximize2, Minimize2,
} from 'lucide-react';
import usePreferences from '../hooks/usePreferences';
import FormattingToolbar from './FormattingToolbar';
import DocumentCover from './DocumentCover';

function SaveStatus({ status, onRetry, deleting }) {
  return (
    <div role="status" className={'save-state ' + status}>
      {status === 'saved' && <><CloudCheck /> Saved</>}
      {status === 'saving' && <><LoaderCircle className="spin" /> Saving...</>}
      {status === 'unsaved' && <><span className="pending-dot" /> Unsaved changes</>}
      {status === 'failed' && (
        <><CloudOff /> Save failed — <button disabled={deleting} onClick={onRetry}>Retry</button></>
      )}
    </div>
  );
}

export default function Editor({
  focus, toggleFocus, open, mobile, openRef, toggleSidebar, activeNoteId, createdAt,
  isLoading, loadFailed, retryLoad, saveStatus, onRetry, deleting,
  titleRef, contentRef, title, content, handleTitleChange, handleContentChange,
  handleCreateNote, isCreating,
}) {
  const { prefs } = usePreferences();
  const words = content.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

  return (
    <main className="editor" inert={mobile && open}>
      <header className="topbar">
        {!open && !focus && (
          <button className="icon-button" ref={openRef} aria-controls="notes-panel"
            aria-expanded={false} aria-label="Open sidebar" onClick={toggleSidebar} title="Open sidebar">
            <PanelLeftOpen />
          </button>
        )}
        {!focus && <div className="breadcrumb" aria-label="Location">
          <span className="workspace-label"><FolderOpen /> Workspace</span>
          {activeNoteId && (
            <>
              <ChevronRight className="crumb-arrow" />
              <span className="truncate current-note">{title || 'Untitled Note'}</span>
            </>
          )}
        </div>}
        {activeNoteId && (
          <div className="document-info">
            {!focus && (prefs.wordCount || prefs.readingTime) && (
              <span className="word-count">
                {prefs.wordCount && <span>{words} {words === 1 ? 'word' : 'words'}</span>}
                {prefs.readingTime && <span>{Math.ceil(words / 200)} min read</span>}
              </span>
            )}
            <SaveStatus status={saveStatus} onRetry={onRetry} deleting={deleting} />
          </div>
        )}
        <button className="icon-button focus-switch" onClick={toggleFocus}
          aria-label={focus ? 'Exit focus mode' : 'Focus mode'} aria-pressed={focus}
          title={focus ? 'Exit focus mode (Esc)' : 'Focus mode (Ctrl+Shift+F)'}>
          {focus ? <Minimize2 /> : <Maximize2 />}
        </button>
      </header>
      {activeNoteId ? (
        <>
          <div className="document-scroll" key={activeNoteId}>
            <div className="paper">
              {prefs.covers && <DocumentCover noteId={activeNoteId} paused={prefs.reducedMotion || !prefs.animations || focus} />}
              <input ref={titleRef} value={title} readOnly={deleting} className="document-title"
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="Untitled Note" aria-label="Note title" autoComplete="off" spellCheck="false" />
              {createdAt && (
                <time className="created-date" dateTime={createdAt}>
                  <CalendarDays size={14} />
                  {new Date(createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </time>
              )}
              <textarea ref={contentRef} value={content} readOnly={deleting}
                onChange={(event) => handleContentChange(event.target.value)}
                placeholder="Start writing..." aria-label="Note content" spellCheck={prefs.spellcheck} />
            </div>
          </div>
          {prefs.toolbar && !focus && <FormattingToolbar contentRef={contentRef} onChange={handleContentChange} disabled={deleting} />}
        </>
      ) : isLoading ? (
        <div className="paper loading-paper" aria-hidden="true">
          <div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
        </div>
      ) : (
        <div className="empty-editor">
          <div className="empty-icon">{loadFailed ? <CloudOff /> : <FilePenLine />}</div>
          <h1>{loadFailed ? 'Notes unavailable' : 'Your first note'}</h1>
          <p>{loadFailed ? 'Check your connection and try again.' : 'Create a note to start writing.'}</p>
          {loadFailed ? <button className="new-note" onClick={retryLoad}>Retry</button> :
            <button className="new-note" onClick={handleCreateNote} disabled={isCreating}><Plus /> New Note</button>}
        </div>
      )}
    </main>
  );
}
