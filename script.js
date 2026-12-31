const appsList = [
    {
        id: "FloatScreen",
        owner: "ganithpasindu",
        repo: "FloatScreen",
        site: "https://ganithpasindu.github.io/FloatScreen/"
    },
    {
        id: "Aura-pro",
        owner: "ganithpasindu",
        repo: "Aura-pro",
        site: "https://ganithpasindu.github.io/Aura-Pro/"
    }
];

let appsCache = [];

function formatTitle(name) {
    return name.replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function getWebsiteIconSources(siteUrl) {
    const base = siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`;
    return [
        `${base}icon.png`,
        `${base}icon.ico`,
        `${base}assets/icon.png`,
        `${base}assets/icon.ico`,
        `${base}favicon.png`,
        `${base}favicon.ico`
    ];
}

window.handleAppIconError = function (imgEl, initials) {
    const queue = JSON.parse(imgEl.dataset.fallbacks || "[]");
    if (queue.length > 0) {
        imgEl.src = queue.shift();
        imgEl.dataset.fallbacks = JSON.stringify(queue);
    } else {
        const box = imgEl.parentElement;
        if (box) box.textContent = initials;
    }
};

function escapeAttr(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;");
}

async function fetchRealAppData(item) {
    const title = formatTitle(item.repo);
    let description = "";
    let tag = "App";

    try {
        const res = await fetch(`https://api.github.com/repos/${item.owner}/${item.repo}`);
        if (res.ok) {
            const data = await res.json();
            description = (data.description || "").trim();
            tag = data.language || (data.topics && data.topics[0]) || "Web App";
        }
    } catch (e) {
        console.warn("Could not fetch GitHub description for:", item.repo);
    }

    return {
        id: item.id,
        title,
        tag,
        description: description || "No description provided on GitHub yet.",
        site: item.site
    };
}

function renderApps(items) {
    const grid = document.getElementById("apps-grid");
    if (!grid) return;

    if (!items.length) {
        grid.innerHTML = `<div class="empty-state">No matching apps found.</div>`;
        return;
    }

    grid.innerHTML = items.map(app => {
        const initials = app.title.slice(0, 2).toUpperCase();
        const sources = getWebsiteIconSources(app.site);
        const firstSrc = sources.shift() || "";
        const fallbacksAttr = escapeAttr(JSON.stringify(sources));

        const iconHTML = firstSrc
            ? `<img src="${escapeAttr(firstSrc)}" alt="${escapeAttr(app.title)} icon" data-fallbacks="${fallbacksAttr}" onerror="handleAppIconError(this, '${initials}')">`
            : initials;

        return `
            <a href="${escapeAttr(app.site)}" target="_blank" rel="noopener noreferrer" class="app-card">
                <div class="card-header">
                    <div class="app-icon-box">${iconHTML}</div>
                    <div>
                        <h3 class="app-title">${escapeAttr(app.title)}</h3>
                        <span class="app-tag">${escapeAttr(app.tag)}</span>
                    </div>
                </div>
                <p class="app-description">${escapeAttr(app.description)}</p>
                <div class="card-footer">
                    <span class="open-pill">Open Site</span>
                </div>
            </a>
        `;
    }).join("");
}

function handleSearch() {
    const q = (document.getElementById("search-input")?.value || "").toLowerCase().trim();
    const filtered = appsCache.filter(app =>
        app.title.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.tag.toLowerCase().includes(q)
    );
    renderApps(filtered);
}

document.addEventListener("DOMContentLoaded", async () => {
    setTimeout(() => {
        const loader = document.getElementById("loader");
        const mainSite = document.getElementById("main-site");
        if (loader) {
            loader.style.opacity = "0";
            setTimeout(() => (loader.style.display = "none"), 500);
        }
        if (mainSite) {
            mainSite.style.display = "flex";
            setTimeout(() => (mainSite.style.opacity = "1"), 50);
        }
    }, 800);

    appsCache = await Promise.all(appsList.map(fetchRealAppData));
    renderApps(appsCache);
});
