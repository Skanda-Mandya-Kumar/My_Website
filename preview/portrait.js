"use strict";

const portrait = document.querySelector("#portrait");
const motionButton = document.querySelector("#portrait-motion");
const context = portrait.getContext("2d");
const tones = window.PORTRAIT_TONES;
const cols = 100;
const rows = 66;
const scale = ["·", "·.:", ".:-", ":+1", "11+=0", "101+0", "0011*1", "01010#", "00101%", "01010@"];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const foreground = [null,"#e98473","#e36d5d","#dc5547","#d24737","#c53a2b","#b93125","#ad291f","#a3231b","#992018"];

if (context && tones?.length === cols * rows) {
  const letters = Array.from(tones, (tone, index) => {
    const choices = scale[Number(tone)];
    return choices[(index * 17 + Math.floor(index / cols) * 13) % choices.length];
  });
  let paused = motion.matches;
  let timer;
  let layout;
  let visible = true;

  function paint(index) {
    const {left,top,stepX,stepY} = layout;
    const x = left + (index % cols) * stepX;
    const y = top + Math.floor(index / cols) * stepY;
    const tone = Number(tones[index]);
    context.fillStyle = "#faf7ef";
    context.fillRect(x,y,stepX,stepY);
    context.fillStyle = foreground[tone] || "#b9b4a9";
    context.fillText(letters[index],x + stepX / 2,y + stepY / 2);
  }

  function redraw() {
    const {width,height} = portrait.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1,3);
    portrait.width = Math.round(width * dpr);
    portrait.height = Math.round(height * dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    const stepX = Math.min(width / cols,height / rows * .64);
    const stepY = stepX / .64;
    layout = {left:(width - cols * stepX) / 2,top:height - rows * stepY,stepX,stepY};
    context.font = "500 " + stepX * 1.47 + "px monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#faf7ef";
    context.fillRect(0,0,width,height);
    for (let index = 0; index < tones.length; index++) paint(index);
    context.fillStyle = "#b9b4a9";
    for (let y = layout.top + stepY / 2; y < height; y += stepY) {
      for (let x = layout.left - stepX / 2; x > 0; x -= stepX) context.fillText("·",x,y);
      for (let x = layout.left + cols * stepX + stepX / 2; x < width; x += stepX) context.fillText("·",x,y);
    }
  }

  function tick() {
    if (!layout) return;
    for (let count = 0; count < 240; count++) {
      const index = Math.floor(Math.random() * tones.length);
      const tone = Number(tones[index]);
      if (tone < 3) continue;
      const choices = scale[tone];
      letters[index] = choices[Math.floor(Math.random() * choices.length)];
      paint(index);
    }
  }

  function sync() {
    clearInterval(timer);
    if (!paused && visible && !document.hidden) timer = setInterval(tick,95);
    motionButton.textContent = paused ? "Play animation" : "Pause animation";
  }

  motionButton.hidden = false;
  motionButton.addEventListener("click",() => {
    paused = !paused;
    sync();
  });
  motion.addEventListener("change",event => {
    paused = event.matches;
    sync();
  });
  document.addEventListener("visibilitychange",sync);
  new ResizeObserver(redraw).observe(portrait);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(portrait);
  redraw();
  sync();
}
