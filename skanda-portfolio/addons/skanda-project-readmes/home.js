(() => {
  const loader = document.querySelector("#cube-loading");
  if (loader) {
    const cube = loader.querySelector(".cube-block");
    const control = loader.querySelector("#cube-turn");
    let turns = 0;
    for (const side of ["front","back","right","left","top","bottom"]) {
      const face = document.createElement("span");
      face.className = "cube-side cube-" + side;
      for (let index = 0; index < 9; index++) face.append(document.createElement("i"));
      cube.append(face);
    }
    control.addEventListener("click",() => {
      turns++;
      cube.style.setProperty("--cube-x", (turns % 2 ? -36 : -24) + "deg");
      cube.style.setProperty("--cube-y", (-34 + turns * 90) + "deg");
    });
    const finish = () => loader.remove();
    if (document.readyState === "complete") finish();
    else {
      loader.classList.add("ready");
      window.addEventListener("load",finish,{once:true});
      setTimeout(finish,3500);
    }
  }

  const projectsLink = document.querySelector(".featured .sectionRow a");
  const featured = document.querySelector("#featured");
  if (projectsLink && featured) {
    projectsLink.classList.add("homepageShowcaseLink","button");
    featured.after(projectsLink);
  }

  const dialog = document.querySelector("#keyboard-welcome");
  const dock = document.querySelector(".synth-dock");
  if (!dialog || !dock || typeof dialog.showModal !== "function") return;
  const toggle = dock.querySelector("#synth-toggle");
  dialog.append(dock);
  dialog.addEventListener("close",() => {
    if (toggle.getAttribute("aria-expanded") === "true") toggle.click();
  });
  dialog.querySelector("[data-try-synth]").addEventListener("click",event => {
    if (toggle.getAttribute("aria-expanded") !== "true") toggle.click();
    event.currentTarget.hidden = true;
    dock.querySelector(".key")?.focus();
  });
  const showWelcome = () => {
    if (location.hash && location.hash !== "#home") return;
    try {
      if (sessionStorage.getItem("portfolio-keyboard-welcome")) return;
      sessionStorage.setItem("portfolio-keyboard-welcome","1");
    } catch {}
    if (toggle.getAttribute("aria-expanded") === "true") toggle.click();
    dialog.showModal();
  };
  if (document.readyState === "complete") showWelcome();
  else window.addEventListener("load",showWelcome,{once:true});
})();
