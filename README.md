# Danis | Interactive 3D WebGL Portfolio

<div align="center">
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Three.js-0.182-black?style=for-the-badge&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/R3F-9.4-purple?style=for-the-badge&logo=react" alt="React Three Fiber" />
  <img src="https://img.shields.io/badge/GSAP-3.14-green?style=for-the-badge&logo=greensock" alt="GSAP" />
  <img src="https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
</div>

<br/>

[Kadek Daniswara Bala Pradana](https://www.daniswara.cv/) is a software developer based in Badung, Bali. His portfolio pairs a hand-drawn 3D corridor with a [contact card](https://www.daniswara.cv/card).

## Pages and loading

- The entrance and corridor load first. Opening a room fetches its code and artwork. A first visit can take longer than a return visit.
- The [text portfolio](https://www.daniswara.cv/?view=text#portfolio) includes the profile and projects. Select **Profile & services** on the map or press Tab and Enter at the entrance to open it. The same content is available without JavaScript or WebGL 2.
- The contact card works without React or WebGL in the browser. A small script adds native sharing and clipboard support.
- Vite renders both pages at build time. Edit public profile details in `src/data/profile.js` and project entries in `src/data/galleryProjects.js` and `src/components/canvas/rooms/Studio/contentData.js`. The text portfolio and 3D rooms share those project records.
- Edit the bilingual summary and six service descriptions in `build/content.js`. The build also publishes a [plain text profile](https://www.daniswara.cv/llms.txt) for sharing with readers and summarization tools. The service examples reference real project IDs.
- `build/portfolio.jsx` defines metadata and structured data. The two canonical URLs are listed in `public/sitemap.xml`, referenced by `public/robots.txt`.

## Local development

Use a Node.js version supported by Vite 7 and run these commands from the repository root.

```bash
npm ci
npm run dev
```

### Danis dan kucing salah cetak

`npm run dev` and `npm run build` both use the full-color tour. The explicit `--mode salah-cetak` commands still work. For the previous artwork, run `npm run dev -- --mode sketchbook` or `npm run dev:classic`.

Danis waves at the window or above the sign on a narrow screen. Open the doors to see the receipt fold, the cat jump and Danis wave. The greeting starts automatically on each loop through the corridor and repeats the wave while you linger. Scroll or swipe to approach faster, or back up before takeoff to unfold the receipt. Lower graphics settings keep the four-frame animation, the banking plane and the moving clouds. They limit extra scenery and floating code symbols. With reduced motion enabled, Danis and the paper cats hold a single pose, the plane stays level and the clouds stop drifting. Scrolling still moves you through the story.

Danis and the cat each use eight complete drawings in the corridor. Each room loads its own four-frame cat animation when you visit. In Studio, the cat and robot ride clouds beside the scrolling screens. Select `danis.log` on the robot’s cloud for the hidden terminal. In About, the cat rides the paper plane facing the direction of travel. The five optional 3D props include a mail boat that sets sail after confirmed delivery. Artwork lives in `src/components/canvas/art/salah-cetak/` and `src/components/canvas/corridor/salah-cetak/`. The texture preloader shares the artwork selection with the scene. The original projects, secrets, navigation and text portfolio remain available.

Discover five of the seven secrets to unlock **BP** (Blueprint Mode) and **DR** (The Draft Room). The browser saves unique discoveries locally. Toggle Blueprint Mode from BP or inside the archive. Press Escape to close the archive. Reloading keeps the discoveries and starts in color.

### Badung, di Balik Layar

`npm run dev -- --mode badung` opens the separate experiment with interactive 3D miniatures. Drag a model, or focus it and use the arrow keys. Home resets the viewing angle. Select the blue plus or the main action, then choose **Lihat cara kerja** to open the base. Switch projects with the arrows at the bottom. **Karya**, **Layanan**, **Tentang** and **Kontak** remain available throughout. Escape closes a panel.

Build and preview the candidate in a separate directory with these commands.

```bash
preview_dir=$(mktemp -d)
npm run build:badung -- --outDir "$preview_dir"
npm run preview -- --outDir "$preview_dir"
```

The three demonstrations run locally and use fictional transactions. Mock Web3Forms when testing the contact form. The [local review](docs/portfolio-v2/badung-review.md) covers browser checks and outstanding device testing.

### Portfolio 2.0 preview

Run `npm run dev -- --mode entrance` for the opt-in 3D tour. Hover over the window or tap it to wave. In the corridor, select a sketch and press Escape or use the close button to return. The Gallery links three featured cards to their case studies. The Studio desk links to AI and IoT services, and About illustrates the milestones in `src/data/profile.js`.

For an isolated build, choose a fresh output directory outside the repository.

```bash
preview_dir=$(mktemp -d)
npm run build -- --mode entrance --outDir "$preview_dir"
npm run preview -- --outDir "$preview_dir"
```

The `entrance` preview uses the older door illustrations and loads moving decorations according to graphics quality and motion preferences. If a room is slow or unavailable, the visitor can open its text section instead.

Contact uses the existing Web3Forms destination in both modes. Use a mock for browser tests. Successful delivery requires both an HTTP success status and a JSON boolean `success` equal to `true`. In the preview, the bottle floats away only after confirmation and when motion is enabled.

Mahaputra Sejahtera and Data Management share a neutral cover illustration. Keep operational screenshots and employee data out of `public/`.

## Validation

```bash
npm run lint
npm test
npm run preview
```

`npm test` builds the site and checks the generated HTML, canonical links, structured data, project assets, sitemap, routing and contact handling. Use the preview build for browser checks and performance comparisons.

## 🤝 Contributing & Feedback

All PRs improving the shader physics, 3D math logic, or component memoization runtimes are welcome. Please refer to our new `.github` Issue and Pull Request templates when submitting!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingRoom`)
3. Commit your Changes (`git commit -m 'feat: Added realistic liquid simulation to Contact Room'`)
4. Push to the Branch (`git push origin feature/AmazingRoom`)
5. Open a Pull Request

---

*Designed and developed by Danis.*
