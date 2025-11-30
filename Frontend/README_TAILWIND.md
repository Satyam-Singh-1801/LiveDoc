Tailwind CSS setup (React) — quick steps

This project component `Navbar.jsx` uses Tailwind utility classes. If Tailwind isn't set up yet in this Frontend project, follow these steps (PowerShell commands).

1) Install Tailwind and peers

```powershell
cd Frontend
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

2) Configure `tailwind.config.js`

Open `tailwind.config.js` and set content to scan your React files:

```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', '../**/templates/**/*.html'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

3) Add Tailwind directives to your main CSS (e.g., `src/index.css` or similar). Create or update `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

4) Import CSS in your React entry (usually `src/index.js` or `src/main.jsx`):

```js
import './index.css'
```

5) Start dev server

```powershell
# In Frontend folder
npm run start
```

Notes & SEO/accessibility tips used in the component
- Uses semantic `<nav>` and `role` attributes for navigation.
- Uses descriptive link text for SEO and accessibility (no empty anchors).
- Uses accessible buttons (aria-expanded, aria-controls, sr-only text).

If you want, I can:
- Add a small SVG logo file and wire it into the navbar.
- Configure dark mode and theming in `tailwind.config.js`.
- Add a small unit test or Storybook story for the navbar.

If Tailwind is already installed, just ensure the CSS is imported and reload dev server. If you want I can also update `package.json` scripts or check for Tailwind presence in your repo.
