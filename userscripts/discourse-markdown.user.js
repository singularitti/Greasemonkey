// ==UserScript==
// @name         Download Discourse Markdown
// @namespace    https://github.com/singularitti/Greasemonkey
// @version      1.1.0
// @description  Open a Discourse topic or post as raw Markdown, return to the discussion, or download a Markdown file.
// @author       singularitti
// @license      MIT
// @match        *://*/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==

(() => {
  "use strict";

  async function addReturnButton(rawRoute) {
    const [, forumPath, topicId, postNumber] = rawRoute;
    const topic = new URL(location.href);
    topic.pathname = `${forumPath}/t/${topicId}${postNumber ? `/${postNumber}` : ""}`;
    topic.search = "";
    topic.hash = "";

    // Raw documents have no Discourse HTML metadata. A direct visit has no referring topic either.
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const prefix = `${forumPath}/t/`;
    const fromTopic = referrer?.origin === topic.origin && referrer.pathname.startsWith(prefix)
      && new RegExp(`^(?:[^/]+/)?${topicId}(?:/\\d+)?/?$`).test(referrer.pathname.slice(prefix.length));
    if (!fromTopic) {
      try {
        const response = await fetch(location.href, { method: "HEAD", mode: "same-origin" });
        if (response.headers.get("X-Discourse-Route") !== "posts/markdown_num") return;
      } catch {
        return;
      }
    }

    const back = document.createElement("button");
    back.type = "button";
    back.textContent = postNumber ? "Back to post" : "Back to topic";
    back.addEventListener("click", () => location.assign(fromTopic && !postNumber ? referrer.href : topic.href));
    document.body.prepend(back);
  }

  const rawRoute = location.pathname.match(/^(.*)\/raw\/(\d+)(?:\/(\d+))?\/?$/);
  if (rawRoute && /^text\/(plain|markdown)$/.test(document.contentType)) {
    addReturnButton(rawRoute);
    return;
  }

  // A forum can live on any domain, and Discourse can open a topic without a page load.
  if (!document.querySelector('#data-discourse-setup, meta[name="generator"][content^="Discourse" i]')) {
    return;
  }

  function currentTopic(post) {
    const route = location.pathname.match(/^(.*)\/t\/(.+?)\/?$/);
    if (!route) return;

    const parts = route[2].split("/");
    const article = post || document.querySelector("article[data-topic-id]");
    const id = article?.dataset.topicId || (/^\d+$/.test(parts[0]) ? parts[0] : parts[1]);
    if (!/^\d+$/.test(id)) return;

    const number = post?.id.slice("post_".length);
    const raw = new URL(`${location.origin}${route[1]}/raw/${id}${number ? `/${number}` : ""}`);
    return { id, raw, number };
  }

  async function readMarkdown(url) {
    const response = await fetch(url, { mode: "same-origin", headers: { Accept: "text/plain" } });
    if (!response.ok) throw new Error(`The forum returned HTTP ${response.status}.`);
    if (!/^text\/(plain|markdown)\b/i.test(response.headers.get("Content-Type") || "")) {
      throw new Error("The forum did not return raw Markdown. Check your access to this topic.");
    }
    return response.text();
  }

  async function download(button, post) {
    const topic = currentTopic(post);
    if (!topic) return;
    const { number } = topic;
    const label = button.textContent;
    button.disabled = true;
    try {
      const pages = [];
      if (number) {
        button.textContent = "Downloading post…";
        pages.push(await readMarkdown(topic.raw));
      } else {
        // An empty page follows the final page, even when it contains exactly 100 posts.
        for (let page = 1; ; page++) {
          button.textContent = `Downloading page ${page}…`;
          if (page > 1) topic.raw.searchParams.set("page", page);
          const markdown = await readMarkdown(topic.raw);
          if (!markdown && pages.length) break;
          if (!markdown) throw new Error("The forum returned an empty topic.");
          if (markdown === pages[pages.length - 1]) {
            throw new Error("The forum returned the same raw page twice.");
          }
          pages.push(markdown);
        }
      }
      const file = new Blob(pages, { type: "text/markdown;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `topic-${topic.id}${number ? `-post-${number}` : ""}.md`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    } catch (error) {
      window.alert(`Markdown download failed. ${error.message}`);
    } finally {
      button.textContent = label;
      button.disabled = false;
    }
  }

  function addButtons(container, post) {
    if (!container || container.querySelector(":scope > .discourse-download-markdown")) return;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "btn btn-small btn-flat";
    open.textContent = post ? "Open raw post" : "Open raw topic";
    open.addEventListener("click", () => {
      const topic = currentTopic(post);
      if (topic) location.assign(topic.raw.href);
    });

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-small btn-flat discourse-download-markdown";
    button.textContent = post ? "Download post .md" : "Download topic .md";
    button.addEventListener("click", () => download(button, post));
    container.append(open, button);
  }

  function updateButtons() {
    if (!location.pathname.includes("/t/")) return;
    addButtons(document.querySelector("#topic-title"));
    for (const post of document.querySelectorAll('article[id^="post_"], .crawler-post[id^="post_"]')) {
      if (/^post_\d+$/.test(post.id) && !post.querySelector(".discourse-download-markdown")) {
        addButtons(post.querySelector(".post-menu-area, .crawler-post-meta") || post, post);
      }
    }
  }

  // Discourse replaces posts as you scroll and its router reuses the same document.
  let frame;
  new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      updateButtons();
    });
  }).observe(document.body, { childList: true, subtree: true });
  updateButtons();
})();
