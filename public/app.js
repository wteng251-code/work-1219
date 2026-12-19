const THEME_KEY = "portfolio-theme";
let allProjects = [];
let activeTag = "全部";

function applyTheme(theme) {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
    if (toggleBtn) toggleBtn.textContent = "淺色模式";
  } else {
    root.removeAttribute("data-theme");
    if (toggleBtn) toggleBtn.textContent = "深色模式";
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = saved || (prefersDark ? "dark" : "light");
  applyTheme(initialTheme);

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const nextTheme = isDark ? "light" : "dark";
      localStorage.setItem(THEME_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  }
}

function createTagsElement(tags) {
  const tagsWrap = document.createElement("div");
  tagsWrap.className = "tags";
  (tags || []).forEach((tagText) => {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = tagText;
    tagsWrap.appendChild(tag);
  });
  return tagsWrap;
}

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "card";

  const title = document.createElement("h3");
  title.textContent = project.title;

  const summary = document.createElement("p");
  summary.textContent = project.summary;

  const tagsWrap = createTagsElement(project.tags);

  const link = document.createElement("a");
  link.href = project.url || "#";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "查看專案 →";

  card.append(title, summary, tagsWrap, link);
  return card;
}

function renderProjects() {
  const projectsGrid = document.getElementById("projects-grid");
  const filtered =
    activeTag === "全部"
      ? allProjects
      : allProjects.filter((p) => (p.tags || []).includes(activeTag));

  if (filtered.length === 0) {
    projectsGrid.innerHTML = '<p class="status-text">沒有符合此標籤的專案。</p>';
    return;
  }

  projectsGrid.replaceChildren(...filtered.map(createProjectCard));
}

function renderFilters() {
  const filtersEl = document.getElementById("project-filters");
  const tags = ["全部", ...new Set(allProjects.flatMap((p) => p.tags || []))];

  const buttons = tags.map((tag) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn${tag === activeTag ? " active" : ""}`;
    btn.textContent = tag;
    btn.addEventListener("click", () => {
      activeTag = tag;
      renderFilters();
      renderProjects();
    });
    return btn;
  });

  filtersEl.replaceChildren(...buttons);
}

function closeModal() {
  const modal = document.getElementById("post-modal");
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
}

async function openPostModal(slug) {
  const modal = document.getElementById("post-modal");
  const metaEl = document.getElementById("modal-meta");
  const titleEl = document.getElementById("modal-title");
  const tagsEl = document.getElementById("modal-tags");
  const bodyEl = document.getElementById("modal-body");

  metaEl.textContent = "";
  titleEl.textContent = "載入文章中...";
  tagsEl.replaceChildren();
  bodyEl.replaceChildren();
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");

  try {
    const res = await fetch(`/api/posts/${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error("Post fetch failed");
    const { post } = await res.json();

    metaEl.textContent = post.date || "";
    titleEl.textContent = post.title;
    tagsEl.replaceChildren(...createTagsElement(post.tags).childNodes);

    const paragraphs = Array.isArray(post.content) ? post.content : [post.summary || ""];
    bodyEl.replaceChildren(
      ...paragraphs.map((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        return p;
      })
    );
  } catch (err) {
    titleEl.textContent = "無法載入文章";
    const p = document.createElement("p");
    p.textContent = "請稍後再試。";
    bodyEl.replaceChildren(p);
  }
}

function createPostCard(post) {
  const card = document.createElement("article");
  card.className = "card";

  const meta = document.createElement("div");
  meta.className = "card-meta";
  meta.textContent = post.date || "";

  const title = document.createElement("h3");
  title.textContent = post.title;

  const summary = document.createElement("p");
  summary.textContent = post.summary;

  const tagsWrap = createTagsElement(post.tags);

  const readBtn = document.createElement("button");
  readBtn.type = "button";
  readBtn.className = "read-btn";
  readBtn.textContent = "閱讀全文 →";
  readBtn.addEventListener("click", () => openPostModal(post.slug));

  card.append(meta, title, summary, tagsWrap, readBtn);
  return card;
}

async function loadData() {
  const projectsGrid = document.getElementById("projects-grid");
  const postsList = document.getElementById("posts-list");

  try {
    const [projectsRes, postsRes] = await Promise.all([
      fetch("/api/projects"),
      fetch("/api/posts"),
    ]);

    if (!projectsRes.ok || !postsRes.ok) {
      throw new Error("API response error");
    }

    const projectsData = await projectsRes.json();
    const postsData = await postsRes.json();

    allProjects = projectsData.projects || [];
    renderFilters();
    renderProjects();

    postsList.replaceChildren(
      ...(postsData.posts || []).map(createPostCard)
    );
  } catch (err) {
    projectsGrid.innerHTML = '<p class="status-text">無法載入專案資料。</p>';
    postsList.innerHTML = '<p class="status-text">無法載入文章資料。</p>';
  }
}

function initModalEvents() {
  const closeBtn = document.getElementById("modal-close");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initModalEvents();
  loadData();
});
