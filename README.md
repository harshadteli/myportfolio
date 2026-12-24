<center>
  <img src="https://cdn.dribbble.com/userupload/28117148/file/original-c0db2041822a946b9529b5ae1fdf08e8.gif" >
</center>
# Harshad Teli Portfolio

A premium, responsive developer portfolio for Harshad Sanjay Teli. The frontend uses plain HTML, CSS and JavaScript and connects to GAS for portfolio content, contact submissions and admin operations.

## Structure

```text
Harshad-Portfolio/
├── index.html
├── admin.html
├── connect.js
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   ├── responsive.css
│   │   ├── animations.css
│   │   └── admin.css
│   ├── js/
│   │   ├── main.js
│   │   ├── theme.js
│   │   ├── animations.js
│   │   ├── projects.js
│   │   ├── github.js
│   │   ├── updates.js
│   │   ├── contact.js
│   │   ├── chatbot.js
│   │   └── admin.js
│   └── images/
│       ├── profile.jpg
│       ├── profile-about.jpg
│       ├── projects/
│       ├── certificates/
│       └── experience/
└── README.md
```

## 🚀 Portfolio Features

![Frontend and Admin Features](./assets/images/portfolio-features.png)

## GitHub integration

The frontend gets GitHub profile and repository data from the Apps Script `getGithubData` action. Apps Script caches successful results for six hours and reads the GitHub username from the Profile sheet.

To reduce GitHub API rate-limit errors, optionally set `GITHUB_TOKEN` in Apps Script **Project Settings → Script Properties**. Use a token limited to reading public repository metadata. Never put this token in frontend code or commit it. The page shows a link to the GitHub profile if the API is temporarily unavailable.

After adding the `getGithubData` action to `Code.gs`, save and redeploy the Apps Script Web App, then confirm `connect.js` points to that deployment.

## Frontend deployment

Deploy this folder to any static host, for example GitHub Pages, Netlify or Vercel. Keep all files together, because the relative paths assume the same folder structure.

For GitHub Pages, push the site files to a GitHub repository, then open **Settings → Pages**, choose **Deploy from a branch**, select the `main` branch and `/ (root)`, and save. Keep the Apps Script Web App URL in `connect.js`; it is a public endpoint, not a secret. The Gemini key and admin credentials stay in Apps Script Script Properties.

For local testing, serve the folder through a local web server rather than opening `index.html` directly:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.

