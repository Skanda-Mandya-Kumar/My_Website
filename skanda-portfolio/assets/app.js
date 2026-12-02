"use strict";
const seed = window.PORTFOLIO;
const labels = {projects:"Projects",awards:"Awards",certifications:"Certifications",blog:"Blog"};
const descriptions = {
  projects:"FPGA prototypes, processor simulators, and embedded systems.",
  awards:"Recognition for engineering, academic work, and IEEE service.",
  certifications:"Credentials and professional training.",
  blog:"Notes on computer architecture, embedded systems, and what I’m learning."
};
const el = (name, value, css) => {
  const node = document.createElement(name);
  if (value) node.textContent = value;
  if (css) node.className = css;
  return node;
};
const link = (name, href, css) => Object.assign(el("a", name, css), {href});
const button = (name, action, css = "button") => {
  const node = Object.assign(el("button",name,css), {type:"button"});
  node.addEventListener("click",action);
  return node;
};
const webURL = value => {
  try {
    const url = new URL(value);
    return ["https:","http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
};
const data = seed;

function cards(items) {
  const grid = el("div",null,"cards");
  for (const item of items) {
    const card = link("", "#" + item.category + "/" + encodeURIComponent(item.id), "card");
    card.append(el("span",item.meta || labels[item.category],"mono"),el("h3",item.title),el("p",item.summary));
    grid.append(card);
  }
  return grid;
}

function pageShell(title, description) {
  const shell = el("section",null,"pageShell");
  const heading = el("h1",title,"pageTitle");
  heading.tabIndex = -1;
  shell.append(heading);
  if (description) shell.append(el("p",description,"pageLead"));
  return shell;
}

function certifications(items) {
  const shell = pageShell("Certifications","Credentials, course certificates, and membership recognition.");
  const filters = el("div",null,"credentialFilters");
  filters.setAttribute("role","group");
  filters.setAttribute("aria-label","Filter certifications by topic");
  const grid = el("div",null,"credentialGrid");
  const topics = ["All",...new Set(items.map(item => item.topic))];
  function choose(topic) {
    for (const control of filters.children) {
      control.setAttribute("aria-pressed",String(control.textContent === topic));
    }
    const shown = topic === "All" ? items : items.filter(item => item.topic === topic);
    grid.replaceChildren(...shown.map(item => {
      const card = el("article",null,"credentialCard");
      const header = el("div",null,"credentialHeader");
      header.append(el("span",item.issuer),el("span",item.kind));
      const links = el("div",null,"credentialActions");
      const url = webURL(item.url);
      const proof = webURL(item.proof);
      if (url) links.append(link("View credential",url));
      if (proof) links.append(link("View on LinkedIn",proof));
      for (const action of links.children) {
        action.setAttribute("aria-label",action.textContent + " for " + item.title);
      }
      card.append(header,el("h2",item.title),el("p","Issued " + item.date),links);
      return card;
    }));
  }
  for (const topic of topics) filters.append(button(topic,() => choose(topic),"credentialFilter"));
  choose("All");
  shell.append(filters,grid);
  return shell;
}

function blogPage(id) {
  const shell = pageShell("Blog",descriptions.blog);
  const endpoint = document.body.dataset.blogEndpoint;
  if (!endpoint) {
    shell.append(el("p","Blog is unavailable."));
    return shell;
  }
  const results = el("div");
  const status = el("p","Loading posts…");
  status.setAttribute("role","status");
  if (id) shell.append(link("Back to Blog","#blog","back"));
  else {
    const composer = el("details",null,"blogComposer");
    composer.append(el("summary","Write a post"));
    const form = el("form");
    function field(label, control) {
      const wrap = el("label",label);
      wrap.append(control);
      form.append(wrap);
      return control;
    }
    const title = field("Title",Object.assign(el("input"),{name:"title",required:true,maxLength:180}));
    const body = field("Post",Object.assign(el("textarea"),{name:"body",required:true,maxLength:30000,rows:10}));
    const password = field("Publishing password",Object.assign(el("input"),{name:"password",type:"password",autocomplete:"off",required:true,maxLength:256}));
    const submit = Object.assign(el("button","Publish post","solid"),{type:"submit"});
    const notices = el("p");
    notices.setAttribute("role","status");
    form.append(submit,notices);
    form.addEventListener("submit",async event => {
      event.preventDefault();
      if (!title.value.trim() || !body.value.trim()) return;
      const payload = new FormData(form);
      payload.set("action","skanda_blog_publish");
      submit.disabled = true;
      password.value = "";
      notices.textContent = "Publishing…";
      try {
        const response = await fetch(endpoint,{method:"POST",body:payload,credentials:"same-origin"});
        const answer = await response.json();
        if (!response.ok || !answer.success) throw new Error(typeof answer.data === "string" ? answer.data : "Publishing failed.");
        form.reset();
        location.hash = "#blog/" + encodeURIComponent(answer.data.id);
      } catch (error) {
        notices.textContent = error instanceof SyntaxError ? "Publishing is temporarily unavailable." : error.message;
      } finally {
        submit.disabled = false;
      }
    });
    composer.append(form);
    shell.append(composer);
  }
  shell.append(status,results);
  const url = new URL(endpoint,location.href);
  url.searchParams.set("action","skanda_blog_list");
  fetch(url,{cache:"no-store",credentials:"same-origin"}).then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  }).then(answer => {
    if (!answer.success || !Array.isArray(answer.data)) throw new Error();
    status.textContent = "";
    if (id) {
      const post = answer.data.find(item => encodeURIComponent(item.id) === id);
      if (!post) { status.textContent = "This post is unavailable."; return; }
      const heading = shell.querySelector("h1");
      heading.textContent = post.title;
      if (shell.isConnected) document.title = post.title + " · Skanda Mandya Kumar";
      shell.querySelector(".pageLead").remove();
      results.append(el("p",post.meta,"mono"),el("div",post.body,"article"));
    } else if (answer.data.length) results.append(cards(answer.data));
    else status.textContent = "No posts yet.";
  }).catch(() => { status.textContent = "Posts are temporarily unavailable."; });
  return shell;
}

function render(navigate = false) {
  const [raw,id] = location.hash.slice(1).split("/");
  const active = Object.hasOwn(labels,raw) || ["about","contact"].includes(raw) ? raw : "home";
  const home = document.querySelector("#home");
  const page = document.querySelector("#page");
  home.hidden = active !== "home";
  synthDock.hidden = home.hidden;
  if (!home.hidden) toggleSynth(synthOpen);
  page.hidden = active === "home";
  for (const tab of document.querySelectorAll(".top a")) {
    if (tab.hash === "#" + active) tab.setAttribute("aria-current","page");
    else tab.removeAttribute("aria-current");
  }
  let shell;
  if (active === "home") {
    document.querySelector("#featured").replaceChildren(cards(data.items.filter(item => item.category === "projects").slice(0,3)));
  } else if (active === "blog") {
    shell = blogPage(id);
  } else if (active === "certifications") {
    shell = certifications(data.items.filter(item => item.category === active));
  } else if (Object.hasOwn(labels,active)) {
    const items = data.items.filter(item => item.category === active);
    const item = id ? items.find(entry => encodeURIComponent(entry.id) === id) : null;
    if (item) {
      shell = pageShell(item.title,item.summary);
      shell.prepend(link("Back to " + labels[active],"#" + active,"back"));
      if (item.id === "adaptive-cache") {
        const image = Object.assign(el("img",null,"projectImage"),{src:(document.body.dataset.portfolioAssets || "") + "silicon.webp",alt:"Illustrative macro view of a silicon chip and circuit traces"});
        shell.append(image);
      }
      if (item.meta) shell.append(el("p",item.meta,"mono"));
      if (item.body) shell.append(el("div",item.body,"article"));
      const url = webURL(item.url);
      if (url) shell.append(link(active === "projects" ? "Visit project link" : "Open related link",url,"button"));
    } else {
      shell = pageShell(labels[active],descriptions[active]);
      if (id) shell.append(el("p","This entry is unavailable."));
      if (items.length) shell.append(cards(items));
      else shell.append(el("p",active === "blog" ? "No posts yet." : "No entries yet."));
    }
  } else if (active === "about") {
    shell = pageShell("About me","I’m Skanda Mandya Kumar, a computer engineering graduate student at California State University, Fullerton.");
    const bio = el("div",null,"article");
    bio.append(el("p","My interests span CPU microarchitecture, performance modeling, FPGA prototyping, and embedded firmware. My master’s project explores adaptive cache isolation on a RISC-V softcore."),el("p","I’ve taught computer architecture, digital design, and Python. I also serve as Treasurer for the IEEE Orange County Section and volunteer with IEEE student and young professional programs."));
    shell.append(bio,link("View projects","#projects","solid"));
  } else if (active === "contact") {
    shell = pageShell("Get in touch","I’m interested in opportunities across computer architecture, performance modeling, silicon validation, and embedded systems.");
    const {email,linkedIn,github} = data.contact;
    const channels = el("ul");
    for (const [title,url] of [["Email",email ? "mailto:" + encodeURIComponent(email) : ""],["LinkedIn",webURL(linkedIn)],["GitHub",webURL(github)]]) {
      if (url) {
        const li = el("li");
        li.append(link(title,url));
        channels.append(li);
      }
    }
    if (channels.children.length) shell.append(channels);
    else shell.append(el("p","Contact details will be added here."));
  }
  page.replaceChildren(...(shell ? [shell] : []));
  document.title = (shell?.querySelector("h1")?.textContent ? shell.querySelector("h1").textContent + " · " : "") + "Skanda Mandya Kumar";
  if (navigate) {
    window.scrollTo({top:0});
    shell?.querySelector("h1")?.focus({preventScroll:true});
  }
}

const noteNames = ["C","D","E","F","G","A","B","C","D"];
const semitones = [0,2,4,5,7,9,11,12,14];
const keyMap = "asdfghjkl";
const keyElements = [];
let audio;
const synthDock = document.querySelector(".synth-dock");
const synthPanel = document.querySelector("#synth-panel");
const synthToggle = document.querySelector("#synth-toggle");
let synthOpen = true;
try { synthOpen = !sessionStorage.getItem("skanda-synth-seen"); } catch {}

function toggleSynth(open) {
  synthOpen = open;
  synthPanel.hidden = !open;
  synthToggle.setAttribute("aria-expanded",String(open));
  synthToggle.textContent = open ? "Close keyboard" : "Keyboard";
  if (open) {
    try { sessionStorage.setItem("skanda-synth-seen","true"); } catch {}
  }
}
synthToggle.addEventListener("click",() => toggleSynth(!synthOpen));
window.addEventListener("keydown",event => {
  if (event.key === "Escape" && synthOpen && !synthDock.hidden) {
    if (synthDock.contains(document.activeElement)) synthToggle.focus();
    toggleSynth(false);
  }
});
function play(index) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const display = document.querySelector("#note");
  if (!Audio) {
    display.textContent = "AUDIO UNAVAILABLE";
    return;
  }
  audio ||= new Audio();
  audio.resume().then(() => {
    const osc = audio.createOscillator();
    const envelope = audio.createGain();
    const time = audio.currentTime;
    osc.type = document.querySelector("#wave").value;
    osc.frequency.value = 261.626 * 2 ** (semitones[index] / 12);
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(.15,time + .018);
    envelope.gain.exponentialRampToValueAtTime(.0001,time + .63);
    osc.connect(envelope).connect(audio.destination);
    osc.start(time);
    osc.stop(time + .66);
    osc.onended = () => {osc.disconnect(); envelope.disconnect();};
    const key = keyElements[index];
    key.classList.add("active");
    setTimeout(() => key.classList.remove("active"),175);
    display.textContent = "NOTE " + noteNames[index] + (index < 7 ? "4" : "5");
  }).catch(() => { display.textContent = "AUDIO UNAVAILABLE"; });
}
for (const [index,key] of [...keyMap].entries()) {
  const control = button(key.toUpperCase(),() => play(index),"key");
  control.setAttribute("aria-label",noteNames[index] + (index < 7 ? "4" : "5") + ", keyboard " + key.toUpperCase());
  keyElements.push(control);
  document.querySelector("#keys").append(control);
}
window.addEventListener("keydown",event => {
  if (synthDock.hidden || !synthOpen || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target.closest("input,textarea,select,[contenteditable]")) return;
  const index = keyMap.indexOf(event.key.toLowerCase());
  if (event.key.length === 1 && index >= 0) play(index);
});
window.addEventListener("hashchange",() => render(true));
render();
