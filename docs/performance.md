# Performance

Six techniques the frontend uses, and what to do when adding code. Paths are relative to `frontend/`.

## 1. Lazy loading

Pages and images load only when they are needed.

- Add new pages with `lazy()` in `src/routes/lazyPages.ts`.
- `Avatar` images use `loading="lazy"` unless `priority` is set. Do the same for other images, such as post photos.

## 2. Code splitting

The build produces several small files instead of one large file.

- Each lazy page becomes its own file.
- `react` and `redux` libraries have separate files, set in `vite.config.ts`, so browsers can keep them cached when app code changes.

## 3. Dynamic imports

`import()` downloads a module at the moment it is called.

```ts
const ChatPage = lazy(() => import('@/components/pages/ChatPage'))
```

Use it for pages and for large things that are not needed on first load, such as an emoji picker or a video player. A component loaded with `lazy()` needs a default export and a `<Suspense>` around it.

## 4. Asset compression

`vite-plugin-image-optimizer` (with `sharp` and `svgo`) makes images and SVG files smaller during the build. Put images in `src/assets/` or `public/`.

This does not cover photos and videos uploaded by users. The backend will have to compress those.

## 5. Build compression

`build/compress.ts` writes `.gz` (gzip) and `.br` (Brotli) copies of text files of 1 KB or more into `dist/`.

The production web server must be configured to send these copies. Without that, they are not used.

## 6. Priority hints

These tell the browser what to download first.

- Use `priority` on `Avatar` for images visible as soon as the page opens.
- On the single most important image of a page, `fetchPriority="high"` helps. Using it on many images cancels the benefit.

## Checking the result

Run `npm run build` and read the file sizes it prints.
