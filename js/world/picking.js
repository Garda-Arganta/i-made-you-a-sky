// Hover and click on stars: a real 44px button sits over each star's position on screen
// (easy to hit, keyboard reachable), projected from 3D every frame while picking is on.
import { Vector3 } from 'three';

export function createPicker(container, targets, onPick) {
  // targets: [{ id, name, position: Vector3, cls }]
  const items = targets.map((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `star-pick ${t.cls || ''}`;
    b.tabIndex = -1;
    b.setAttribute('aria-label', t.name);
    if (t.label !== false) {
      const label = document.createElement('span');
      label.className = 'star-label';
      label.textContent = t.name;
      b.append(label);
    }
    b.addEventListener('click', (e) => { e.stopPropagation(); onPick(t); });
    container.append(b);
    return { t, b };
  });

  const v = new Vector3();
  let on = false;

  return {
    // active: clickable. named: only the names show (placed, not clickable), e.g. before the lines draw.
    update(camera, active, named = false) {
      if (active !== on) {
        on = active;
        container.classList.toggle('picking', on);
        for (const { b } of items) b.tabIndex = on ? 0 : -1;
      }
      container.classList.toggle('naming', named && !on);
      if (!on && !named) return;
      for (const { t, b } of items) {
        v.copy(t.position);
        if (camera) v.project(camera);  // without a camera (no-WebGL fallback) positions are already screen coordinates (-1…1)
        const onScreen = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;  // behind the camera projects mirrored
        b.style.visibility = onScreen ? '' : 'hidden';
        b.style.transform = `translate(${((v.x + 1) / 2) * innerWidth}px, ${((1 - v.y) / 2) * innerHeight}px)`;
      }
    },
    mark(id) {
      const it = items.find((i) => i.t.id === id);
      if (it) it.b.classList.add('opened');
    },
  };
}
