(() => {
  const data = window.PORTFOLIO;
  const source = document.querySelector("#portfolio-projects-data");
  const page = document.querySelector("#page");
  if (!data || !source || !page) return;
  const projects = JSON.parse(source.textContent);
  data.items = [...projects, ...data.items.filter(item => item.category !== "projects")];

  function decorate() {
    const [route,id] = location.hash.slice(1).split("/");
    const project = projects.find(item => item.id === id);
    if (route !== "projects" || !project) return;
    const section = page.querySelector(".pageShell");
    if (!section || section.querySelector(".projectReadme")) return;
    const repository = section.querySelector("a.button");
    if (repository) {
      repository.remove();
      repository.textContent = "View repository on GitHub";
    }
    const article = document.createElement("article");
    article.className = "projectReadme";
    if (project.html) {
      // WordPress sanitizes the rendered README before it reaches the browser.
      article.innerHTML = project.html;
      article.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener("click", event => {
          const heading = document.getElementById(anchor.hash.slice(1));
          if (!heading) return;
          event.preventDefault();
          heading.scrollIntoView();
        });
      });
    } else {
      article.textContent = "A README is not available for this repository.";
    }
    section.append(article);
    if (repository) section.append(repository);
  }

  new MutationObserver(decorate).observe(page,{childList:true});
  decorate();
})();
