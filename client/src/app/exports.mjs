export function makeExport(format, notes, active) {
  if (format === 'json') {
    const data = notes.map(({ _id, title, content, createdAt, updatedAt }) =>
      ({ _id, title, content, createdAt, updatedAt }));
    return { filename: 'syncnote-notes.json', type: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  const title = active.title || 'Untitled Note';
  const content = active.content ?? '';
  const name = title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 80) || 'note';
  if (format === 'md') {
    return { filename: name + '.md', type: 'text/markdown', text: '# ' + title + '\n\n' + content };
  }
  const plain = content.replace(/^#{1,2} /gm, '').replace(/\*\*(.+?)\*\*/g, '$1');
  return { filename: name + '.txt', type: 'text/plain', text: title + '\n\n' + plain };
}

export function download(file) {
  const url = URL.createObjectURL(new Blob([file.text], { type: file.type + ';charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = file.filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
