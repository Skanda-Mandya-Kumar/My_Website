(() => {
  const control = document.querySelector(".chipControl");
  if (!control) return;
  const model = control.querySelector(".chipModel");
  let x = 28;
  let y = -25;
  let drag;
  let moved = false;
  function rotate(nextX, nextY) {
    x = Math.max(-80, Math.min(80, nextX));
    y = nextY;
    model.style.setProperty("--chip-x", x + "deg");
    model.style.setProperty("--chip-y", y + "deg");
  }
  control.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
    moved = false;
    control.setPointerCapture(event.pointerId);
  });
  control.addEventListener("pointermove", event => {
    if (drag?.id === event.pointerId) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      rotate(x - dy * .6, y + dx * .72);
      Object.assign(drag,{x:event.clientX,y:event.clientY});
    } else if (event.pointerType === "mouse") {
      const bounds = control.getBoundingClientRect();
      rotate(28 - 65 * ((event.clientY - bounds.top) / bounds.height - .5),
             -25 + 115 * ((event.clientX - bounds.left) / bounds.width - .5));
    }
  });
  control.addEventListener("lostpointercapture",() => { drag = undefined; });
  control.addEventListener("click",event => {
    if (!moved || event.detail === 0) rotate(x,y + 45);
    moved = false;
  });
  control.addEventListener("keydown",event => {
    const offsets = {ArrowLeft:[0,-18],ArrowRight:[0,18],ArrowUp:[-12,0],ArrowDown:[12,0]};
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    rotate(x + offset[0],y + offset[1]);
  });
})();
