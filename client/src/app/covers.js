export const covers = [
  { id: 'obsidian-mountains', name: 'Obsidian Mountains' },
  { id: 'aurora', name: 'Aurora' },
  { id: 'ember', name: 'Ember' },
  { id: 'midnight-ocean', name: 'Midnight Ocean' },
  { id: 'forest', name: 'Forest' },
  { id: 'abstract', name: 'Abstract' },
].map((cover) => ({ ...cover, src: '/covers/' + cover.id + '.webp' }));

export function adjacent(cover, direction) {
  return covers[(covers.indexOf(cover) + direction + covers.length) % covers.length];
}
