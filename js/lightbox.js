// Shared lightbox for the three gallery pages (everyday, gatherings, portraits).
// Each page builds its own .painting-item list from its `paintings` array, then calls
// initLightbox(paintings). This adds: open by click, Enter or Space; previous/next
// buttons, arrow keys and swipe inside the lightbox; Escape and backdrop to close;
// focus kept inside the open lightbox and returned to the painting on close.
function initLightbox(paintings) {
    const lightbox = document.getElementById('lightbox');
    const image = document.getElementById('lightboxImage');
    const closeBtn = lightbox.querySelector('.close-lightbox');
    const items = Array.from(document.querySelectorAll('.painting-item'));
    const total = paintings.length;
    let current = -1;

    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-labelledby', 'lightboxTitle');
    closeBtn.setAttribute('aria-label', 'Close');

    // Previous/next buttons and a position counter, added here so the page markup stays unchanged
    const prevBtn = makeButton('lightbox-nav prev', 'Previous painting', '\u2190');
    const nextBtn = makeButton('lightbox-nav next', 'Next painting', '\u2192');
    const counter = document.createElement('div');
    counter.className = 'lightbox-counter';
    counter.setAttribute('aria-live', 'polite');
    lightbox.append(prevBtn, nextBtn, counter);

    function makeButton(className, label, text) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = className;
        b.setAttribute('aria-label', label);
        b.textContent = text;
        return b;
    }

    function src(p) { return `images/paintings/${p.folder}/${p.filename}`; }

    function show(index) {
        current = (index + total) % total;
        const p = paintings[current];
        image.src = src(p);
        image.alt = p.title;
        document.getElementById('lightboxTitle').textContent = p.title;
        document.getElementById('lightboxMedium').textContent = p.medium;
        const sizeEl = document.getElementById('lightboxSize');
        const hasSize = p.size && p.size !== 'n/a';
        sizeEl.textContent = hasSize ? p.size : '';
        sizeEl.style.display = hasSize ? '' : 'none';
        document.getElementById('lightboxLocation').textContent = p.location;
        document.getElementById('lightboxDescription').textContent = p.description;
        const order = document.getElementById('orderButton');
        const badge = document.getElementById('unavailableBadge');
        if (p.availability === 'yes') {
            order.href = `contact.html?painting=${encodeURIComponent(p.title)}`;
            order.style.display = 'inline-block';
            badge.style.display = 'none';
        } else {
            order.style.display = 'none';
            badge.style.display = 'inline-block';
        }
        counter.textContent = `${current + 1} / ${total}`;
        // Warm the cache for the neighbours so browsing feels instant
        [current - 1, current + 1].forEach(i => { new Image().src = src(paintings[(i + total) % total]); });
    }

    function open(index) {
        show(index);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    }

    function close() {
        if (!lightbox.classList.contains('active')) return;
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        // Return focus to the painting last shown, which also scrolls it into view
        if (items[current]) items[current].focus();
    }

    // Make each painting reachable and openable from the keyboard
    items.forEach((item, i) => {
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `View ${paintings[i].title}`);
        item.addEventListener('click', () => open(i));
        item.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
        });
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => show(current - 1));
    nextBtn.addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });

    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowLeft') show(current - 1);
        else if (e.key === 'ArrowRight') show(current + 1);
        else if (e.key === 'Tab') {
            // Keep Tab inside the lightbox while it is open
            const focusable = Array.from(lightbox.querySelectorAll('button, a[href]'))
                .filter(el => el.offsetParent !== null);
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    // Swipe left/right on phones and tablets
    let startX = null, startY = null;
    lightbox.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', e => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        startX = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
}
