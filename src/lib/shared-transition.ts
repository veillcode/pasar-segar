// Foto dan nama produk "terbang" antara kartu dan halaman detail.
// Yang digerakkan adalah salinan di atas halaman, hanya transform dan opacity.
const DURATION = 550;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

export function sharedStyle(_slug: string, _part: "image" | "title") {
  return undefined;
}

function makeClone(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const clone = el.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-shared");
  clone.removeAttribute("data-hero");
  Object.assign(clone.style, {
    position: "fixed", left: `${r.left}px`, top: `${r.top}px`, margin: "0",
    width: `${r.width}px`, height: `${r.height}px`, visibility: "visible",
    zIndex: "100", pointerEvents: "none", transformOrigin: "top left",
  });
  document.body.appendChild(clone);
  return { clone, rect: r, font: parseFloat(getComputedStyle(el).fontSize), radius: parseFloat(getComputedStyle(el.parentElement!).borderRadius) || 0 };
}

function fly(source: HTMLElement | null, targetSelector: string, toDetail: boolean) {
  if (!source || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const img = source.querySelector<HTMLImageElement>("img");
  const title = source.querySelector<HTMLElement>('[data-shared="title"]');
  if (!img || !title) return;

  const a = makeClone(img);
  const t = makeClone(title);
  // nama panjang tidak terpotong "..." saat terbang
  t.clone.classList.remove("line-clamp-1");
  Object.assign(t.clone.style, { zIndex: "101", width: "max-content", whiteSpace: "nowrap" });
  let tries = 0;

  const fadeOut = () => [a.clone, t.clone].forEach((el) => {
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }).onfinish = () => el.remove();
  });

  const find = () => {
    const target = document.querySelector<HTMLElement>(targetSelector);
    const toImg = target?.querySelector<HTMLImageElement>("img");
    const toTitle = target?.querySelector<HTMLElement>('[data-shared="title"]');
    if (!toImg || !toTitle) {
      if (++tries < 30) requestAnimationFrame(find);
      else fadeOut();
      return;
    }
    toImg.style.visibility = toTitle.style.visibility = "hidden";
    // tunggu posisi scroll selesai diatur router
    requestAnimationFrame(() => requestAnimationFrame(() => run(toImg, toTitle)));
  };

  const run = (toImg: HTMLElement, toTitle: HTMLElement) => {
    const show = () => { toImg.style.visibility = toTitle.style.visibility = ""; };
    const b = toImg.getBoundingClientRect();
    const tb = toTitle.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) { show(); fadeOut(); return; }

    const s = b.width / a.rect.width;
    const toRadius = toDetail ? 0 : parseFloat(getComputedStyle(toImg.parentElement!.closest("a")!).borderRadius) || 0;
    const anim = a.clone.animate(
      [
        { transform: "none", borderRadius: `${a.radius}px` },
        { transform: `translate(${b.left - a.rect.left}px, ${b.top - a.rect.top}px) scale(${s})`, borderRadius: `${toRadius / s}px` },
      ],
      { duration: DURATION, easing: EASING, fill: "forwards" },
    );
    const ts = parseFloat(getComputedStyle(toTitle).fontSize) / t.font;
    t.clone.animate(
      [{ transform: "none" }, { transform: `translate(${tb.left - t.rect.left}px, ${tb.top - t.rect.top}px) scale(${ts})` }],
      { duration: DURATION, easing: EASING, fill: "forwards" },
    );
    anim.onfinish = () => { show(); a.clone.remove(); t.clone.remove(); };
  };

  requestAnimationFrame(find);
}

export function startShared(slug: string, card: HTMLElement) {
  fly(card, `[data-hero="${slug}"]`, true);
}

export function goBack(slug: string) {
  fly(document.querySelector<HTMLElement>(`[data-hero="${slug}"]`), `[data-card="${slug}"]`, false);
  history.back();
}