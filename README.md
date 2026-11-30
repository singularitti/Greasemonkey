# Greasemonkey

My Greasemonkey user scripts

## Download Discourse Markdown

[Install from Greasy Fork](https://greasyfork.org/en/scripts/608168-download-discourse-markdown) with a userscript manager such as Userscripts for Safari or Greasemonkey for Firefox.

Choose **Open raw topic** beneath a Discourse topic title or **Open raw post** on an individual post to read the original Markdown in the same tab. At the top of the raw page, **Back to topic** or **Back to post** returns you to the discussion.

From either view, choose **Download topic .md** to save the discussion or **Download post .md** to save one post. The topic download includes Discourse’s author and date headers and collects every raw page. The script requests Markdown from the forum you are reading using your existing access.

## Publish another userscript

1. Create one readable `.user.js` file in `userscripts/` with its own `@name`, `@description`, `@version`, and appropriate `@match` and `@license` entries. The scripts can share this repository’s `@namespace`.
2. Test the script in your browser, then commit and push it to `main`. Open the file on GitHub and copy its **Raw** URL.
3. Sign in to [Greasy Fork’s import page](https://greasyfork.org/en/import), paste that file’s raw URL, select the sync mode, and submit. Each file gets a separate listing. With automatic sync, publish later updates by increasing the file’s `@version` and pushing to the same path.
