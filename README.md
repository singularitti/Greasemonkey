# Greasemonkey

My Greasemonkey user scripts

## Download Discourse Markdown

[Install the userscript](https://raw.githubusercontent.com/singularitti/Greasemonkey/main/userscripts/discourse-markdown.user.js) with a userscript manager such as Userscripts for Safari or Greasemonkey for Firefox.

Open a Discourse topic and choose **Download topic .md** beneath the title to save the discussion, or **Download post .md** on a reply or the opening post to save just its source. The topic download includes Discourse’s author and date headers and collects every raw page. The script requests Markdown from the forum you are reading using your existing access.

## Publish another userscript

1. Create one readable `.user.js` file in `userscripts/` with its own `@name`, `@description`, `@version`, and appropriate `@match` and `@license` entries. The scripts can share this repository’s `@namespace`.
2. Test the script in your browser, then commit and push it to `main`. Open the file on GitHub and copy its **Raw** URL.
3. Sign in to [Greasy Fork’s import page](https://greasyfork.org/en/import), paste that file’s raw URL, select the sync mode, and submit. Each file gets a separate listing. With automatic sync, publish later updates by increasing the file’s `@version` and pushing to the same path.
