/**
 * Shared layout and project helpers for the portfolio pages.
 *
 * Every page that uses this file must provide a body with a data-page value:
 * "home", "resume", "projects", or "project". The script creates the shared
 * header and footer after the document finishes parsing.
 *
 * Project data is defined by projects/projects.json. Callers render that data
 * with buildCard() or consume individual fields for project detail pages.
 */

/**
 * Navigation entries used in the shared header.
 *
 * Each tuple contains [relative page URL, visible label, data-page key].
 * @type {Array<[string, string, string]>}
 */
const PAGES = [
    ["index.html", "Home", "home"],
    ["projects.html", "Projects", "projects"],
    ["resume.html", "Resume", "resume"]
];

/** External profile links used in the shared footer. @type {Readonly<{linkedin: string, github: string}>} */
const LINKS = {
    linkedin: "https://www.linkedin.com/in/mason-becker-5b20581b6",
    github: "https://github.com/marobeck"
};

/**
 * Creates an HTML element and applies optional CSS classes and text content.
 *
 * The text argument is assigned with textContent rather than innerHTML so
 * project values containing markup characters are displayed as plain text.
 *
 * @param {string} tag - Valid HTML element tag name.
 * @param {string|null} [cls] - One or more space-separated CSS classes.
 * @param {string|null} [text] - Text content; null and undefined are skipped.
 * @returns {HTMLElement} The newly created element.
 */
function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

/**
 * Builds and inserts the shared navigation header and footer.
 *
 * A project detail page is marked as active under the Projects navigation item.
 * Header markup is inserted before the first body child, and the footer is
 * appended after the page's existing content.
 */
function renderChrome() {
    const page = document.body.dataset.page;
    const active = page === "project" ? "projects" : page;

    const nav = el("header", "nav");
    nav.innerHTML = `<div class="wrap"><a class="brand" href="index.html">Mason Becker</a><nav class="nav-links">` +
        PAGES.map(([h, l, k]) => `<a href="${h}" class="${k === active ? "current" : ""}">${l}</a>`).join("") +
        `</nav></div>`;
    document.body.prepend(nav);

    const f = el("footer", "footer");
    f.innerHTML = `<div class="wrap"><span>&copy; 2026 Mason Becker &middot; Long Beach, CA</span><span><a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn</a> &nbsp;|&nbsp; <a href="${LINKS.github}" target="_blank" rel="noopener">GitHub</a></span></div>`;
    document.body.append(f);
}

/**
 * Maps human-readable project status labels to CSS modifier classes.
 *
 * Unknown status values deliberately produce an empty modifier rather than
 * preventing the status text itself from being rendered.
 * @type {Readonly<{[status: string]: string}>}
 */
const STATUS = {
    "Complete": "complete",
    "Ongoing": "ongoing",
    "In development": "wip"
};

/**
 * Maps project status labels to descriptive tooltips for accessibility.
 * @type {Readonly<{[status: string]: string}>}
 */
const STATUS_TITLES = {
    "Complete": "Project is complete and fully functional.",
    "Ongoing": "Project is ongoing and may receive future updates.",
    "In development": "Project is in development and may be incomplete or unstable."
}

/**
 * Creates a project status badge.
 * @param {string|null|undefined} s - Status label from project data.
 * @returns {HTMLSpanElement|null} A badge, or null when no status is supplied.
 */
function statusBadge(s) {
    let badge = s ? el("span", "badge " + (STATUS[s] || ""), s) : null;
    if (badge && STATUS_TITLES[s]) {
        badge.title = STATUS_TITLES[s];
    }
    return badge;
}

/**
 * Converts an array of tag labels into the shared tag-list DOM structure.
 * @param {string[]|null|undefined} tags - Project technologies or categories.
 * @returns {HTMLDivElement} A container with one span per tag.
 */
function tagList(tags) {
    const d = el("div", "tags");
    (tags || []).forEach(t => d.append(el("span", "tag", t)));
    return d;
}

/**
 * Describes the shape of an entry in projects/projects.json.
 *
 * This typedef documents fields used by the shared card and detail-page logic.
 * Fields not applicable to a project type may be omitted.
 *
 * @typedef {Object} Project
 * @property {string} title - Project name.
 * @property {"technical"|"game"} type - Determines the link and cover behavior.
 * @property {string} [folder] - Folder name for technical project assets and write-up.
 * @property {string} [url] - External itch.io URL for game projects.
 * @property {string} [thumbnail] - Image or GIF filename.
 * @property {"diagram"} [cover] - Requests a generated pipeline instead of an image.
 * @property {Array<string|[string, string|null]>} [pipeline] - Diagram node names and optional edge labels.
 * @property {string} [status] - One of the labels recognized by STATUS.
 * @property {string} [date] - Display date or project-period text.
 * @property {string} [role] - The person's role on the project.
 * @property {string} [summary] - Short project description.
 * @property {string[]} [tags] - Technologies and disciplines displayed as tags.
 * @property {boolean} [featured] - Whether the project appears on the home page.
 * @property {string} [github] - Optional source repository URL.
 */

/**
 * Determines a project's destination link.
 *
 * Game projects link directly to their external URL. Engineering projects link
 * to project.html and pass the project folder as the id query parameter.
 *
 * @param {Project} p - Project record.
 * @returns {string} Relative or absolute project URL.
 */
function projectHref(p) {
    return p.type === "game" ? p.url : `project.html?id=${p.folder}`;
}

/**
 * Builds a project's visual cover.
 *
 * A project with cover="diagram" and a pipeline renders a node/link/node
 * schematic. Otherwise, a thumbnail is loaded with a lazy-loading image.
 * Technical thumbnails come from projects/<folder>/; game thumbnails come
 * from projects/covers/.
 *
 * @param {Project} p - Project record.
 * @returns {HTMLDivElement} Container holding the cover image or diagram.
 */
function buildCover(p) {
    const c = el("div", "cover");

    if (p.cover === "diagram" && p.pipeline) {
        const d = el("div", "diagram");
        p.pipeline.forEach((step, i) => {
            const [name, label] = Array.isArray(step) ? step : [step, null];

            // Every node after the first is preceded by a labelled or unlabelled link.
            if (i > 0) {
                const l = el("div", "link");
                if (label) l.append(el("span", null, label));
                d.append(l);
            }
            d.append(el("div", "node", name));
        });
        c.append(d);
    } else if (p.thumbnail) {
        const img = el("img");
        img.alt = p.title;
        img.loading = "lazy";
        img.src = p.type === "game"
            ? `projects/covers/${p.thumbnail}`
            : `projects/${p.folder}/${p.thumbnail}`;
        c.append(img);
    }

    return c;
}

/**
 * Builds a complete clickable project card.
 *
 * Optional metadata is only appended when present. Game cards open in a new,
 * unreferenced browser tab and use itch.io CTA text; engineering cards remain
 * in the site and link to their Markdown write-up.
 *
 * @param {Project} p - Project record.
 * @returns {HTMLAnchorElement} Fully populated project card.
 */
function buildCard(p) {
    const a = el("a", "card");
    a.href = projectHref(p);

    if (p.type === "game") {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
    }
    a.append(buildCover(p));

    const b = el("div", "card-body");
    const meta = el("div", "card-meta");

    // Status is optional, while date is rendered independently in the same row.
    const st = statusBadge(p.status);
    if (st) meta.append(st);
    if (p.date) meta.append(el("span", null, p.date));
    if (meta.children.length) b.append(meta);

    b.append(el("h2", null, p.title));
    if (p.role) b.append(el("div", "role", p.role));
    if (p.summary) b.append(el("p", "summary", p.summary));
    b.append(tagList(p.tags));
    b.append(el("span", "more", p.type === "game"
        ? "Play on itch.io \u2197"
        : "Read the write-up \u2192"));
    a.append(b);

    return a;
}

/**
 * Loads and parses the portfolio's project catalog.
 *
 * This function is asynchronous and assumes the relative data URL is
 * available from each HTML page. Callers receive the parsed array of Project
 * objects and handle loading/errors in their page-level code.
 *
 * @async
 * @returns {Promise<Project[]>} Project records in catalog order.
 * @throws {TypeError} If the fetch request fails in the browser.
 * @throws {SyntaxError} If the response body is not valid JSON.
 */
async function loadProjects() {
    return (await fetch("projects/projects.json")).json();
}

// Register shared chrome only after the DOM exists. This is necessary because
// the script is loaded in the head before each page's body markup is parsed.
document.addEventListener("DOMContentLoaded", renderChrome);
