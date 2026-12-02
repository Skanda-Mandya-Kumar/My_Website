(() => {
  const data = window.PORTFOLIO;
  const source = document.querySelector("#portfolio-awards-data");
  const page = document.querySelector("#page");
  if (!data || !source || !page) return;
  const awards = JSON.parse(source.textContent);
  data.items = [...data.items.filter(item => item.category !== "awards"), ...awards];

  function decorate() {
    const [route,id] = location.hash.slice(1).split("/");
    const section = page.querySelector(".pageShell");
    if (!section || route !== "awards") return;
    section.classList.add("awardsPage");
    const award = awards.find(item => item.id === id);
    if (!award) {
      const cards = section.querySelector(".cards");
      if (cards) cards.classList.add("awardsCards");
      return;
    }
    const sourceLink = section.querySelector("a.button");
    if (sourceLink) sourceLink.textContent = "View official recognition";
    if (!award.photos.length || section.querySelector(".awardGallery")) return;
    const gallery = document.createElement("div");
    gallery.className = "awardGallery";
    for (const photo of award.photos) {
      const link = document.createElement("a");
      link.href = photo.full;
      const image = document.createElement("img");
      image.src = photo.preview;
      image.alt = photo.alt || award.title + " photo";
      image.loading = "lazy";
      link.append(image);
      gallery.append(link);
    }
    section.append(gallery);
  }

  new MutationObserver(decorate).observe(page,{childList:true});
  decorate();
})();
