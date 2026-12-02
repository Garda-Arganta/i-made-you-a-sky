// Remembers which stars she opened, in this browser.
const KEY = 'i-made-you-a-sky';

let data = {};
try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode or blocked storage */ }
data.opened ||= [];

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* the site still works, it just won't remember */ }
}

export const state = {
  isOpened: (id) => data.opened.includes(id),
  open(id) {
    if (!data.opened.includes(id)) { data.opened.push(id); save(); }
  },
  openedCount: (ids) => ids.filter((id) => data.opened.includes(id)).length,
};
