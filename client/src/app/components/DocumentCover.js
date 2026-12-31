import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus, Image as Picture, Pause, Play, X } from 'lucide-react';
import { adjacent, covers } from '../covers';
import useCoverPreferences from '../hooks/useCoverPreferences';
import CoverPicker from './CoverPicker';
import './covers.css';

const motionQuery = '(prefers-reduced-motion: reduce)';
const reducedMotion = () => window.matchMedia(motionQuery).matches;
const hidden = () => document.hidden;
const pausedOnServer = () => true;

function subscribe(update) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  return () => {
    media.removeEventListener('change', update);
    document.removeEventListener('visibilitychange', update);
  };
}

function Artwork({ cover }) {
  const [layers, setLayers] = useState({ front: cover });
  useEffect(() => {
    let current = true;
    const image = new Image();
    image.src = cover.src;
    // Never fade away a loaded cover while the next one is decoding.
    image.decode().then(() => {
      if (!current) return;
      setLayers((old) => old.front === cover ? old : { front: cover, back: old.front });
      for (const direction of [-1, 1]) {
        const preload = new Image();
        preload.fetchPriority = 'low';
        preload.src = adjacent(cover, direction).src;
      }
    }).catch(() => {
      if (current) setLayers({ front: cover });
    });
    return () => { current = false; };
  }, [cover]);

  return (
    <div className="cover-art" role="img" aria-label={layers.front.name}
      style={{ backgroundImage: layers.back && 'url(' + layers.back.src + ')' }}>
      <div key={layers.front.id} style={{ backgroundImage: 'url(' + layers.front.src + ')' }} />
    </div>
  );
}

function Control({ label, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

export default memo(function DocumentCover({ noteId, paused }) {
  const { cover, playing, update } = useCoverPreferences(noteId);
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const swipe = useRef(null);
  const dismiss = useCallback(() => setOpen(false), []);
  const reduced = useSyncExternalStore(subscribe, reducedMotion, pausedOnServer) || paused;
  const invisible = useSyncExternalStore(subscribe, hidden, pausedOnServer);
  const rotating = playing && !reduced && !invisible && !open && !!cover;

  useEffect(() => {
    if (!rotating) return;
    const timer = setTimeout(() => update(adjacent(cover, 1)), 12000);
    return () => clearTimeout(timer);
  }, [rotating, cover, update]);

  function select(item) {
    update(item);
    dismiss();
    trigger.current?.focus({ preventScroll: true });
  }

  function startSwipe(event) {
    if (event.pointerType === 'mouse' || !event.isPrimary || event.target.closest('button')) return;
    swipe.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endSwipe(event) {
    if (!swipe.current || !event.isPrimary) return;
    const dx = event.clientX - swipe.current.x;
    const dy = event.clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) {
      update(adjacent(cover, dx < 0 ? 1 : -1));
    }
  }

  return (
    <section className="cover-area" aria-label="Document cover" data-hidden={invisible}>
      {cover && (
        <div className="cover-frame" onPointerDown={startSwipe} onPointerUp={endSwipe}
          onPointerCancel={() => { swipe.current = null; }}>
          <Artwork cover={cover} />
          <Control label="Previous cover" className="cover-control previous"
            onClick={() => update(adjacent(cover, -1))}><ChevronLeft /></Control>
          <Control label="Next cover" className="cover-control next"
            onClick={() => update(adjacent(cover, 1))}><ChevronRight /></Control>
          <div className="cover-dots">
            {covers.map((item) => (
              <Control key={item.id} label={item.name} aria-pressed={item === cover}
                onClick={() => update(item)}><span /></Control>
            ))}
          </div>
          <Control className="cover-control playback" disabled={reduced}
            label={reduced ? 'Rotation paused by workspace settings' : playing ? 'Pause rotation' : 'Play rotation'}
            onClick={() => update(cover, !playing)}>
            {playing && !reduced ? <Pause /> : <Play />}
          </Control>
        </div>
      )}
      <div className={cover ? 'cover-actions' : 'cover-add'}>
        <button type="button" ref={trigger} aria-haspopup="dialog" aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {cover ? <Picture /> : <ImagePlus />}
          {cover ? 'Change cover' : 'Add cover'}
        </button>
        {cover && <Control className="remove" label="Remove cover" onClick={() => select(null)}><X /></Control>}
      </div>
      <CoverPicker open={open} selected={cover} onSelect={select} onDismiss={dismiss} triggerRef={trigger} />
    </section>
  );
});
