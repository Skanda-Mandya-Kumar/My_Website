"use strict";
const seed = window.PORTFOLIO;
const storageKey = "skanda-portfolio-v1";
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
let data = structuredClone(seed);
try {
  const local = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(local?.items) && local.contact) data = local;
} catch { /* The bundled content still works if storage is disabled. */ }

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

function editor() {
  const shell = pageShell("Content editor","Add projects, awards, certifications, and blog posts. Draft changes save in this browser. Export content.js and replace the deployed copy when you’re ready to share them.");
  const panel = el("div",null,"editor");
  const form = el("form");
  const settings = el("aside");
  const status = el("p");
  status.setAttribute("role","status");
  let selected = "";
  function field(container, name, control) {
    const label = el("label",name);
    label.append(control);
    container.append(label);
    return control;
  }
  const category = field(form,"Section",el("select"));
  for (const [key,name] of Object.entries(labels)) category.add(new Option(name,key));
  const title = field(form,"Title",Object.assign(el("input"),{required:true,maxLength:150}));
  const meta = field(form,"Date, issuer, or technologies",Object.assign(el("input"),{maxLength:150}));
  const summary = field(form,"Summary",Object.assign(el("textarea"),{required:true,maxLength:600}));
  const body = field(form,"Full text",Object.assign(el("textarea"),{maxLength:30000}));
  const url = field(form,"Project, repository, or credential URL",Object.assign(el("input"),{type:"url"}));
  const actions = el("div",null,"actions");
  const remove = button("Delete entry",() => {
    if (!selected || !confirm("Delete this entry from your browser draft?")) return;
    const next = {...data,items:data.items.filter(item => item.id !== selected)};
    if (save(next,"Entry deleted from your draft.")) setFields();
  },"button danger");
  actions.append(Object.assign(el("button","Save entry","solid"),{type:"submit"}),button("New entry",() => setFields()),remove);
  form.append(actions,status);
  const email = field(settings,"Contact email",Object.assign(el("input"),{type:"email",value:data.contact.email || ""}));
  const linkedIn = field(settings,"LinkedIn URL",Object.assign(el("input"),{type:"url",value:data.contact.linkedIn || ""}));
  const github = field(settings,"GitHub URL",Object.assign(el("input"),{type:"url",value:data.contact.github || ""}));
  settings.append(button("Save contact details",() => {
    if (!email.reportValidity() || !linkedIn.reportValidity() || !github.reportValidity()) return;
    if ([linkedIn,github].some(input => input.value && !webURL(input.value))) {
      status.textContent = "Use an http or https address for profile links.";
      return;
    }
    save({...data,contact:{email:email.value.trim(),linkedIn:linkedIn.value.trim(),github:github.value.trim()}},"Contact details saved in this browser.");
  }));
  settings.append(el("p","Export the current draft as a site-ready content file."));
  settings.append(button("Download content.js",() => {
    const file = new Blob(["window.PORTFOLIO = ",JSON.stringify(data,null,2),";\n"],{type:"text/javascript"});
    const objectURL = URL.createObjectURL(file);
    const download = link("",objectURL);
    download.download = "content.js";
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(objectURL),1000);
  }));
  settings.append(el("h3","Edit an existing entry"));
  const list = el("ul");
  settings.append(list);
  function refresh() {
    list.replaceChildren(...data.items.map(item => {
      const li = el("li");
      li.append(button(item.title,() => setFields(item),""));
      return li;
    }));
  }
  function save(next,message) {
    try { localStorage.setItem(storageKey,JSON.stringify(next)); }
    catch { status.textContent = "Browser storage is unavailable or full. Your last saved draft is unchanged."; return false; }
    data = next;
    status.textContent = message;
    refresh();
    return true;
  }
  function setFields(item) {
    selected = item?.id || "";
    category.value = item?.category || "projects";
    for (const [control,key] of [[title,"title"],[meta,"meta"],[summary,"summary"],[body,"body"],[url,"url"]]) control.value = item?.[key] || "";
    remove.hidden = !selected;
    title.focus();
  }
  form.addEventListener("submit",event => {
    event.preventDefault();
    if (!title.value.trim() || !summary.value.trim() || (url.value && !webURL(url.value))) {
      status.textContent = "Add a title, a summary, and a valid web address if you include a link.";
      return;
    }
    const item = {id:selected || crypto.randomUUID(),category:category.value,title:title.value.trim(),meta:meta.value.trim(),summary:summary.value.trim(),body:body.value.trim(),url:url.value.trim()};
    const items = selected ? data.items.map(existing => existing.id === selected ? item : existing) : [item,...data.items];
    if (save({...data,items},"Entry saved in this browser.")) {
      selected = item.id;
      remove.hidden = false;
    }
  });
  remove.hidden = true;
  refresh();
  panel.append(form,settings);
  shell.append(panel);
  return shell;
}

function render(navigate = false) {
  const [raw,id] = location.hash.slice(1).split("/");
  const active = Object.hasOwn(labels,raw) || ["about","contact","editor"].includes(raw) ? raw : "home";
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
  } else {
    shell = editor();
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
