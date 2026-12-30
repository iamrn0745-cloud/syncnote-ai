const same = (a, b) => a && a.title === b.title && a.content === b.content;
const retryDelays = [500, 1000, 2000];

function transient(error) {
  return error instanceof TypeError || error.name === 'TimeoutError' ||
    [408, 429].includes(error.status) || error.status >= 500;
}

// One queue owns one note. Only the newest pending snapshot needs to survive.
export function createSaveQueue(note, write, publish) {
  const id = note._id;
  let draft = { title: note.title ?? '', content: note.content ?? '' };
  let acknowledged = draft;
  let status = 'saved';
  let timer;
  let running;
  let paused = false;
  let retries = 0;

  function report(next) {
    status = next;
    if (!paused) publish(id, draft, status);
  }

  function cancelTimer() {
    clearTimeout(timer);
    timer = undefined;
  }

  function schedule(delay) {
    cancelTimer();
    timer = setTimeout(() => {
      timer = undefined;
      send();
    }, delay);
  }

  function send() {
    if (paused || running) return;
    if (same(acknowledged, draft)) return report('saved');
    const sent = draft;
    report('saving');
    running = Promise.resolve().then(() => write(id, sent)).then(
      () => {
        acknowledged = sent;
        settle(sent);
      },
      (error) => {
        // A lost response may hide a committed write, even if the user undid it.
        acknowledged = null;
        settle(sent, error);
      },
    );
  }

  function settle(sent, error) {
    running = undefined;
    if (same(acknowledged, draft)) {
      cancelTimer();
      report('saved');
    } else if (sent !== draft) {
      // The debounce may already have expired while this request was running.
      report('unsaved');
      if (!timer) send();
    } else if (error && transient(error) && retries < retryDelays.length) {
      report('unsaved');
      if (!paused) schedule(retryDelays[retries++]);
    } else {
      report('failed');
    }
  }

  return {
    edit(patch) {
      const next = { ...draft, ...patch };
      if (paused || same(draft, next)) return;
      draft = next;
      retries = 0;
      cancelTimer();
      if (!running && same(acknowledged, draft)) return report('saved');
      report('unsaved');
      schedule(600);
    },
    flush() {
      if (status !== 'unsaved' || retries > 0) return;
      cancelTimer();
      send();
    },
    retry() {
      if (status !== 'failed') return;
      retries = 0;
      send();
    },
    isDirty: () => status !== 'saved',
    pause() {
      paused = true;
      cancelTimer();
      return running;
    },
    resume() {
      if (!paused) return;
      paused = false;
      report(status);
      if (status === 'unsaved') send();
    },
  };
}
