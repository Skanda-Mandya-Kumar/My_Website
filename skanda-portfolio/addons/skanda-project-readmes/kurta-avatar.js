(() => {
  const actor = document.querySelector(".avatarWalk");
  if (!actor) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = false;
  let hover = false;
  let focus = false;

  function update(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const greet = hover || focus || reduced.matches;
    if (last && !greet) time += Math.min(now - last, 70);
    last = now;
    const lap = time % 14000;
    const running = lap >= 8800;
    const progress = running ? 1 - (lap - 8800) / 5200 : lap / 8800;
    const step = Math.floor(time / (running ? 130 : 235)) % 2;
    const pose = greet ? 3 : running ? (step ? 2 : 0) : step;
    actor.style.setProperty("--avatar-position", (12 + 72 * progress) + "%");
    actor.style.setProperty("--avatar-direction", greet || !running ? "1" : "-1");
    actor.style.setProperty("--avatar-frame", pose * 100 / 3 + "%");
    actor.style.setProperty("--avatar-step", !greet && running && step ? "-4px" : "0px");
    if (!greet) schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(update);
  }
  function resume() {
    last = 0;
    schedule();
  }
  actor.addEventListener("pointerenter", () => { hover = true; resume(); });
  actor.addEventListener("pointerleave", () => { hover = false; resume(); });
  actor.addEventListener("focus", () => { focus = true; resume(); });
  actor.addEventListener("blur", () => { focus = false; resume(); });
  document.addEventListener("visibilitychange", resume);
  reduced.addEventListener("change", resume);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  }).observe(actor);
})();
