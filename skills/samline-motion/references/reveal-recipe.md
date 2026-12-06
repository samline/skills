# Scroll reveal recipe (vanilla JS and CSS)

Use this only when the project has no reveal owner and `@samline/reveal` is not
installed or recommended. If a reveal owner exists, extend it instead. It is a
recipe to adapt inside the section that owns the targets, not a global
animation system. Reuse the project's lifecycle owner if it has one. No library
is needed.

## States

Each target moves through, once:

`natural` -> `pending` (offscreen only) -> `playing` -> `revealed`

- **natural**: ordinary visible HTML. The default, and the end state.
- **pending**: the only hidden state. Applied after the first observation, and
  only to targets that are below the viewport. Marked with a data attribute
  (for example `data-reveal-pending`) that the section's CSS styles.
- **playing**: an animation of `opacity` and `translate`, once. The animation
  owns those two properties while it runs.
- **revealed**: natural styles restored, marker `data-reveal-done`, observers
  disconnected. No replay when scrolling back.

A restrained start: opacity from 0 and a small translate (about 0.75rem) over
about 600 ms with ease-out, triggered a little before the target intersects
(a root margin of about 4rem, computed from the root font size). No default
delay and no stagger.

## Rules

1. **First observation decides.** On the first observer report, a target that is
   intersecting or already above the viewport bottom is `natural` and finishes
   immediately. Never hide something the visitor could already have seen.
2. **Fast scrolling.** If a later report shows the target is already passed
   (its bottom is above the viewport), finish without animating.
3. **No JavaScript, no support.** Missing `IntersectionObserver` or
   `Element.animate`: stay natural. The pending style exists only while the
   script is active.
4. **Reduced motion.** At load: finish immediately. When it turns on while
   pending or playing: finish immediately and cancel the animation. Add a CSS
   override of the pending style under `prefers-reduced-motion: reduce`.
5. **Focus and hash.** Focus moving into a target, or a hash that points inside
   it, reveals it immediately and cancels the effect.
6. **One owner per property.** Never reveal a node another package transforms
   (marquee track, drawer panel, parallax target) and never nest reveals.
7. **Cleanup.** Setup is idempotent per element (a `WeakMap` of element to
   cleanup). The cleanup is safe to call twice: it finishes the target, aborts
   listeners and disconnects the observer. Run it on navigation and hot reload.
8. **bfcache.** A persisted `pagehide` keeps controllers alive; `pageshow`
   reuses them without replay. Only a real back/forward navigation proves it;
   synthetic events only exercise listener branches.
9. **Animation promises.** Cancelling rejects `animation.finished`; handle or
   avoid awaiting it so cancel never throws an unhandled rejection.
10. **No layered fill.** `fill: forwards` keeps the effect layered over later
    styles; finish by restoring natural styles instead.
11. **Silent for assistive technology.** Decorative opacity must not create
    `aria-live` announcements; keep targets out of live regions.
12. **Group markers.** A group marker (a wrapper that only tags its children)
    never wraps children at runtime; mark each target instead.
13. **Explicit easing.** Ease-out by default; the project can set its own curve.
14. **Dynamic content** (deferred or client-rendered) needs an explicit owner
    that calls setup after inserting the real wrapper and cleanup before
    removing it. A placeholder is never a target. Do not add a global
    mutation observer.

## Controller sketch

```js
const mounted = new WeakMap();

export const setupReveal = (element) => {
  const existing = mounted.get(element);
  if (existing) return existing;
  const events = new AbortController();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let observer;
  let animation;
  let initial = true;
  let disposed = false;

  const finish = () => {
    element.dataset.revealDone = "true";
    delete element.dataset.revealPending;
    observer?.disconnect();
    animation?.cancel();
    animation = undefined;
  };
  const exposeHash = () => {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return; // A malformed hash cannot point inside the target.
    }
    const target = document.getElementById(id);
    if (target && element.contains(target)) finish();
  };
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    finish();
    events.abort();
    mounted.delete(element);
  };
  mounted.set(element, cleanup);
  element.addEventListener("focusin", finish, { signal: events.signal });
  window.addEventListener("hashchange", exposeHash, { signal: events.signal });
  motion.addEventListener("change", () => motion.matches && finish(), {
    signal: events.signal,
  });

  if (
    element.dataset.revealDone ||
    motion.matches ||
    !("IntersectionObserver" in window) ||
    !element.animate ||
    element.contains(document.activeElement)
  ) {
    finish();
    return cleanup;
  }
  // Initial hash check: a deep link into the target must never hide it.
  exposeHash();
  if (element.dataset.revealDone) return cleanup;

  observer = new IntersectionObserver(
    (entries) => {
      if (disposed || element.dataset.revealDone) return;
      for (const entry of entries) {
        const visible =
          entry.isIntersecting || entry.boundingClientRect.top < innerHeight;
        if (initial) {
          initial = false;
          // Never hide content the visitor could already have seen.
          if (visible) return finish();
          element.dataset.revealPending = "true";
          continue;
        }
        // Fast scrolling can pass a target between reports.
        if (entry.boundingClientRect.bottom <= 0) return finish();
        if (visible) {
          observer.disconnect();
          delete element.dataset.revealPending;
          animation = element.animate(
            [
              { opacity: 0, translate: "0 0.75rem" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 600, easing: "ease-out" },
          );
          animation.onfinish = finish;
          return;
        }
      }
    },
    {
      threshold: 0,
      rootMargin: `0px 0px ${4 * parseFloat(getComputedStyle(document.documentElement).fontSize)}px 0px`,
    },
  );
  observer.observe(element);
  return cleanup;
};
```

```css
[data-reveal][data-reveal-pending] {
  opacity: 0;
  translate: 0 0.75rem;
}
@media (prefers-reduced-motion: reduce) {
  [data-reveal][data-reveal-pending] {
    opacity: 1;
    translate: none;
  }
}
```

Only the pending state hides content, and only while the script runs. The Web
Animations API owns opacity and `translate` during playback, so no competing
CSS transition, transform or delay may exist on the target.

## Mounting

Call `setupReveal` once per wrapper from the section that owns it. With
client-side navigation, clear every cleanup before the page swaps and mount
again after it; on hot reload, clear and abort. Without a router, a normal page
load is enough. The stack skill defines the navigation lifecycle events.

## Acceptance matrix

Check at narrow and wide widths, in both themes and with enlarged text:

| Situation                                                  | Expected result                                                            |
| ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| Initial viewport, initial deep scroll, direct hash         | Visible immediately; never hidden by the first report.                     |
| Below the viewport, slow and fast downward scrolling       | Only unseen offscreen targets become pending; passed targets stay natural. |
| Animation completion and reverse scroll                    | Natural styles, no retained animation, no replay.                          |
| Keyboard focus or hash into a pending or playing target    | Immediately visible; the active effect is cancelled.                       |
| No JS, missing observer or animation support               | Natural readable HTML.                                                     |
| Reduced motion at load or enabled while pending or playing | Readable immediately; no effect, no replay after disabling.                |
| Multiple instances, repeated setup, cleanup twice, remount | One controller per target; no duplicated observers or listeners.           |
| Client navigation and hot reload                           | Old effects, observers and listeners released; fresh targets mount.        |
| Real back/forward restoration from bfcache                 | Retained state; completed targets visible; no duplicate setup.             |
| Deferred or dynamic insertion and removal                  | An explicit owner mounts real content and releases it before removal.      |
