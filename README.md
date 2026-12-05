# Ardhi Mahesh — Generative AI & LLM Systems Portfolio

A clean, zero-build-step portfolio website built for **Ardhi Mahesh** (`Generative AI | LLM Applications | RAG | LangGraph`), designed to showcase production-minded AI architectures, enterprise Hewlett Packard (HP) incident operations experience, and interactive project pipelines to recruiters.

## Project Structure

- `index.html` — Main recruiter-facing portfolio page
- `styles.css` — Responsive design system (Dark/Light mode + 4 accent themes)
- `app.js` — Interactive renderer (architecture pipeline explorer, skill filter, deep-dive modal)
- `portfolio-data.js` — Single source of truth for all profile info, links, projects, experience, skills, and DP
- `editor.html` & `editor.js` — Built-in **Visual Portfolio Studio** for editing anything without touching code

---

## How to Edit Your Details in the Future

### Option 1: Visual Editor (No Coding Needed)
1. Open `editor.html` in your browser (or press **`Shift + E`** while on `index.html`, or click **Customize Portfolio** in the footer).
2. Edit any section:
   - **Profile & DP**: Upload a new photo directly (or enter `assets/profile.jpg`), update headline, summary, phone, email, color theme, or Resume PDF path.
   - **LinkedIn & Links**: Paste your exact LinkedIn profile URL, GitHub profile URL, and any extra links (Hugging Face, Medium, etc.).
   - **Projects**: Add new projects, reorder them, update GitHub repo / Live Demo URLs, tech stack tags, and interactive pipeline stages.
   - **Experience / Skills / Education**: Add, update, or remove entries anytime.
3. Click **Preview Changes** to inspect how it looks live.
4. Click **Download `portfolio-data.js`** and replace the existing `portfolio-data.js` file in this folder.

### Option 2: Direct File Edit
Open `portfolio-data.js` in any text editor (VS Code or Notepad), update the values inside `window.PORTFOLIO_DATA`, and save.

### Adding Your Photo (DP) & Resume PDF
- Create an `assets/` folder next to `index.html` (optional if using the photo uploader in `editor.html`).
- Drop `profile.jpg` and/or `Ardhi_Mahesh_Resume.pdf` inside `assets/`.
- Set `avatarUrl: "assets/profile.jpg"` and `resumeUrl: "assets/Ardhi_Mahesh_Resume.pdf"` in `portfolio-data.js` (or via `editor.html`).

---

## Publishing Online (To Share on LinkedIn)

Because this site uses pure static HTML/CSS/JS with zero build steps, you can deploy it for free in under 2 minutes:

### Method A: GitHub Pages (Recommended)
1. Create a public GitHub repository (e.g. `ardhi-mahesh-portfolio` or `<your-username>.github.io`).
2. Upload all files in this folder (`index.html`, `styles.css`, `app.js`, `portfolio-data.js`, `editor.html`, `editor.js`, and `assets/` if created).
3. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `/ (root)`)**.
4. GitHub will give you a live HTTPS link (e.g. `https://<your-username>.github.io/ardhi-mahesh-portfolio/`) to add to your LinkedIn **Featured** section and **Contact Info**.

### Method B: Netlify Drop
1. Visit [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop this entire folder — you get a live HTTPS URL immediately.
