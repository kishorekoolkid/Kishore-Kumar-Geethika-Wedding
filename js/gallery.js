/* Each photo panel rotates through the photos in its own folder. */
const galleryImageExtension = /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i;

window.setupGallery = async function () {
    const panels = document.querySelectorAll('[data-photo-folder]');
    if (!panels.length) return;

    // GitHub Pages builds the index with Jekyll. Local preview can list directories.
    const photoIndex = await fetch('assets/journey-photos.json', { cache: 'no-cache' })
        .then(response => response.ok ? response.json() : null)
        .catch(() => null);

    const galleries = await Promise.all(Array.from(panels, async panel => {
        const folder = panel.dataset.photoFolder;
        const directory = new URL(`assets/${folder}/`, document.baseURI);
        const files = photoIndex?.[folder] ?? await listLocalGalleryPhotos(directory);
        const photos = files
            .filter(file => galleryImageExtension.test(file))
            .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
            .map(file => new URL(encodeURIComponent(file), directory).href);

        const title = panel.dataset.photoAlt ?? panel.querySelector('span').textContent;
        return { panel, photos, title, image: panel.querySelector('img'), index: 0 };
    }));

    const populated = galleries.filter(gallery => gallery.photos.length);
    setupPhotoViewer(populated);
    await showGalleryPhotos(populated);
    const rotating = galleries.filter(gallery => gallery.photos.length > 1);
    if (!rotating.length) return;

    while (true) {
        for (const gallery of rotating) {
            gallery.index = (gallery.index + 1) % gallery.photos.length;
        }
        await showGalleryPhotos(rotating, 5000);
    }
};

async function showGalleryPhotos(galleries, delay = 0) {
    const nextPhotos = galleries.map(async ({ title, photos, image, index }) => {
        const next = image.cloneNode(false);
        next.alt = title;
        next.src = photos[index];
        return next.decode().then(() => next, () => null);
    });
    const [, ...ready] = await Promise.all([
        delay && new Promise(resolve => setTimeout(resolve, delay)),
        ...nextPhotos
    ]);
    galleries.forEach((gallery, index) => {
        const image = ready[index];
        if (!image) return;
        gallery.image.replaceWith(image);
        gallery.image = image;
    });
}

function setupPhotoViewer(galleries) {
    const viewer = document.getElementById('photoViewer');
    if (!galleries.length || typeof viewer.showModal !== 'function') return;

    const heading = document.getElementById('photoViewerTitle');
    const preview = document.getElementById('photoViewerImage');
    const thumbnails = document.getElementById('photoViewerThumbnails');
    let slideshowTimer;
    let zoomAnimation;
    viewer.addEventListener('click', event => {
        if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
        clearTimeout(slideshowTimer);
        zoomAnimation?.cancel();
        preview.removeAttribute('src');
        thumbnails.replaceChildren();
    });

    for (const gallery of galleries) {
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'photo-viewer-trigger';
        trigger.setAttribute('aria-label', `View photos from ${gallery.title}`);
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.addEventListener('click', () => {
            heading.textContent = gallery.title;
            let selected;
            const showPhoto = index => {
                clearTimeout(slideshowTimer);
                zoomAnimation?.cancel();
                if (!viewer.open) return;
                const button = buttons[index];
                selected?.setAttribute('aria-pressed', 'false');
                button.setAttribute('aria-pressed', 'true');
                selected = button;
                preview.src = gallery.photos[index];
                preview.alt = `${gallery.title}, photo ${index + 1} of ${gallery.photos.length}`;
                button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                if (buttons.length > 1) {
                    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                        zoomAnimation = preview.animate?.([
                            { transform: 'scale(1)' },
                            { transform: 'scale(1.3)' }
                        ], { delay: 100, duration: 2900, fill: 'forwards' });
                    }
                    slideshowTimer = setTimeout(() => showPhoto((index + 1) % buttons.length), 3000);
                }
            };
            const buttons = gallery.photos.map((src, index) => {
                const item = document.createElement('li');
                const button = document.createElement('button');
                button.type = 'button';
                button.setAttribute('aria-label', `Photo ${index + 1} of ${gallery.photos.length}`);
                button.setAttribute('aria-pressed', 'false');
                button.addEventListener('click', () => showPhoto(index));
                const thumbnail = document.createElement('img');
                thumbnail.alt = '';
                thumbnail.loading = 'lazy';
                thumbnail.src = src;
                button.append(thumbnail);
                item.append(button);
                thumbnails.append(item);
                return button;
            });
            const initial = Math.max(0, gallery.photos.indexOf(gallery.image.src));
            viewer.showModal();
            showPhoto(initial);
        });
        gallery.panel.append(trigger);
    }
}

async function listLocalGalleryPhotos(directory) {
    try {
        const response = await fetch(directory, { cache: 'no-cache' });
        if (!response.ok) return [];

        const listing = new DOMParser().parseFromString(await response.text(), 'text/html');
        const files = new Set();
        for (const link of listing.querySelectorAll('a[href]')) {
            const url = new URL(link.getAttribute('href'), directory);
            if (url.origin !== directory.origin || !url.pathname.startsWith(directory.pathname)) continue;

            const file = decodeURIComponent(url.pathname.slice(directory.pathname.length));
            if (file && !file.includes('/')) files.add(file);
        }
        return Array.from(files);
    } catch {
        return [];
    }
}
