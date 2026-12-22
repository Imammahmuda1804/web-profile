import * as THREE from "three";
import { boardLimit } from "../../../lib/studioCollection.mjs";

// Studio 23 merges the cork and paper notes into Memory and both prints into
// Memento. Each piece is disconnected. Reuse the original vertices and colors.
function indicesFor(geometry, keep) {
  const { position } = geometry.attributes;
  const indices = [];
  for (let i = 0; i < geometry.index.count; i += 3) {
    if (keep(position, geometry.index.getX(i))) {
      for (let j = i; j < i + 3; j++) indices.push(geometry.index.getX(j));
    }
  }
  return new THREE.Uint16BufferAttribute(indices, 1);
}

export function experienceBoard(parts, panel) {
  const { Memory: board, Memento: prints } = parts;
  const notes = board.geometry.index;
  const showOriginal = prints.visible;
  const cork = indicesFor(board.geometry, (p, i) => p.getZ(i) < -2.14);
  const frame = prints.geometry.clone();
  frame.setIndex(indicesFor(frame, (p, i) => p.getX(i) < 1.55));
  // Center the left Polaroid and undo its original seven-degree tilt.
  frame.translate(-1.014, -3.063, 2.042).rotateZ(THREE.MathUtils.degToRad(7));
  prints.visible = false;

  const slots = Array.from({ length: boardLimit }, (_, i) => {
    const mount = new THREE.Mesh(frame, prints.material);
    mount.castShadow = mount.receiveShadow = true;
    mount.position.z = -2.117;
    mount.userData.boardSlot = i;
    board.add(mount);
    const picture = panel(mount, .426, .3, 0, .03, .014);
    const caption = panel(mount, .393, .061, 0, -.167, .014);
    return { mount, picture, caption };
  });

  return {
    mounts: slots.map(slot => slot.mount),
    update(photos) {
      board.geometry.setIndex(photos.length ? cork : notes);
      slots.forEach(({ mount, picture, caption }, i) => {
        const photo = photos[i];
        mount.visible = !!photo;
        if (!photo) return;
        mount.position.x = photo.x;
        mount.position.y = photo.y;
        mount.scale.setScalar(photo.scale);
        mount.rotation.z = THREE.MathUtils.degToRad(photo.tilt);
        picture(photo.caption, "", photo.src);
        caption(photo.caption);
      });
    },
    dispose() {
      for (const { mount } of slots) board.remove(mount);
      prints.visible = showOriginal;
      frame.dispose();
      board.geometry.setIndex(notes);
    },
  };
}
