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

  const projectData = document.querySelector("#portfolio-projects-data");
  if (featured && projectData) {
    const projects = JSON.parse(projectData.textContent);
    const featuredIds = ["naviq","riscv-simulator","pipeline","cutlass","distributed","dual-mode-car"];
    const showFeatured = () => {
      if (featured.querySelector("[data-home-feature]")) return;
      const cards = featuredIds.map(id => {
        const project = projects.find(item => item.id === id);
        if (!project) return null;
        const card = document.createElement("a");
        card.className = "card";
        card.dataset.homeFeature = id;
        card.href = "#projects/" + encodeURIComponent(id);
        for (const [tag, text, css] of [["span",project.meta,"mono"],["h3",project.title],["p",project.summary]]) {
          const item = document.createElement(tag);
          item.textContent = text;
          if (css) item.className = css;
          card.append(item);
        }
        return card;
      }).filter(Boolean);
      featured.replaceChildren(...cards);
    };
    new MutationObserver(showFeatured).observe(featured,{childList:true});
    showFeatured();
  }

  const page = document.querySelector("#page");
  const resume = document.querySelector("#portfolio-home-script")?.dataset.resume;
  const heroActions = document.querySelector(".heroCopy .solid");
  if (resume && heroActions) {
    const resumeButton = document.createElement("a");
    resumeButton.href = resume;
    resumeButton.className = "button homeResume";
    resumeButton.textContent = "Look at my resume";
    heroActions.after(resumeButton);
  }
  const email = "skandamandyakumar@gmail.com";
  const socials = [
    ["LinkedIn","https://www.linkedin.com/in/skanda-mandya-kumar/"],
    ["Instagram","https://www.instagram.com/skanda_mandya_kumar/"],
    ["Facebook","https://www.facebook.com/skanda.murthy.775/"],
    ["X","https://x.com/k_murthy2"]
  ];
  const renderContact = () => {
    if (location.hash !== "#contact") return;
    const section = page.querySelector(".pageShell");
    if (!section || section.querySelector(".contactLinks")) return;
    const heading = section.querySelector("h1");
    const intro = section.querySelector(".pageLead");
    const actions = document.createElement("div");
    actions.className = "contactLinks";
    const add = (container, label, href, style) => {
      const link = document.createElement("a");
      link.textContent = label;
      link.href = href;
      if (style) link.className = style;
      container.append(link);
    };
    add(actions,"Email me","mailto:" + email,"solid");
    if (resume) add(actions,"Look at my resume",resume,"button");
    const address = document.createElement("p");
    address.className = "contactAddress";
    add(address,email,"mailto:" + email);
    const profiles = document.createElement("nav");
    profiles.className = "contactProfiles";
    profiles.setAttribute("aria-label","Social profiles");
    for (const [name,url] of socials) add(profiles,name,url);
    section.replaceChildren(...[heading,intro,actions,address,profiles].filter(Boolean));
  };
  const renderEducation = () => {
    if (location.hash !== "#about") return;
    const section = page.querySelector(".pageShell");
    if (!section || section.querySelector(".educationSection")) return;
    const education = document.createElement("section");
    education.className = "educationSection";
    const heading = document.createElement("h2");
    heading.textContent = "Education";
    education.append(heading);
    const degrees = [
      ["M.S. in Computer Engineering","California State University, Fullerton","January 2025 – December 2026 (expected)"],
      ["B.E. in Electronics and Communication Engineering","P.E.S. College of Engineering, Mandya","August 2019 – July 2023"]
    ];
    for (const [degree,school,dates] of degrees) {
      const entry = document.createElement("article");
      for (const [tag,value] of [["h3",degree],["p",school],["p",dates]]) {
        const item = document.createElement(tag);
        item.textContent = value;
        entry.append(item);
      }
      education.append(entry);
    }
    section.append(education);
  };
  if (page) {
    const decoratePage = () => {
      renderContact();
      renderEducation();
    };
    new MutationObserver(decoratePage).observe(page,{childList:true});
    decoratePage();
  }

  const dialog = document.querySelector("#keyboard-welcome");
  const dock = document.querySelector(".synth-dock");
  const toast = document.querySelector("#keyboard-hint");
  if (!dialog || !dock) return;

  const toggle = dock.querySelector("#synth-toggle");
  const footer = document.querySelector("footer > div");
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "footerKeyboard";
  trigger.textContent = "Keyboard";
  footer?.append(trigger);
  dialog.append(dock);
  if (toggle.getAttribute("aria-expanded") === "true") toggle.click();

  trigger.addEventListener("click",() => {
    if (typeof dialog.showModal !== "function") return;
    dock.hidden = false;
    if (toggle.getAttribute("aria-expanded") !== "true") toggle.click();
    dialog.showModal();
  });
  dialog.addEventListener("close",() => {
    if (toggle.getAttribute("aria-expanded") === "true") toggle.click();
  });
  window.addEventListener("hashchange",() => {
    if (dialog.open) dialog.close();
  });

  window.addEventListener("keydown",event => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || event.target.closest?.("input,textarea,select,[contenteditable]")) return;
    const index = "asdfghjkl".indexOf(event.key.toLowerCase());
    if (event.key.length !== 1 || index < 0) return;
    const key = dock.querySelectorAll(".key")[index];
    if (!key) return;
    event.stopImmediatePropagation();
    key.click();
  },true);

  const showHint = () => {
    if (!toast) return;
    try {
      if (sessionStorage.getItem("portfolio-keyboard-hint")) return;
      sessionStorage.setItem("portfolio-keyboard-hint","1");
    } catch {}
    toast.hidden = false;
    setTimeout(() => { toast.hidden = true; },1500);
  };
  if (document.readyState === "complete") showHint();
  else window.addEventListener("load",showHint,{once:true});
})();
