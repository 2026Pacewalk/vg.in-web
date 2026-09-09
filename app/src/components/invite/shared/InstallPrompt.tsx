'use client';

import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@/components/Icons';

/**
 * "Keep this invitation on your phone."
 *
 * Two different mechanisms behind one control, because the platforms differ:
 *
 *   Android / Chrome  fires beforeinstallprompt, which we hold and replay when
 *                     the guest taps. One tap, no instructions.
 *   iOS / Safari      has no such event and never will. The only route is
 *                     Share → Add to Home Screen, so the button opens a short
 *                     note showing exactly that.
 *
 * It waits, rather than appearing the moment the invitation opens: a guest who
 * has not yet seen whose wedding it is has no reason to want it on their home
 * screen, and a banner over the couple's names is the wrong first impression.
 *
 * A dismissal is remembered. Nobody should be asked twice.
 */

const DISMISSED = 'vg-install-dismissed';
const DELAY_MS = 14000;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    // iPadOS reports itself as a Mac; the touch points give it away.
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function alreadyInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallPrompt({ open }: { open: boolean }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [show, setShow] = useState(false);
  const [howTo, setHowTo] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      // Without this Chrome shows its own mini-infobar as well as ours.
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);

    const onInstalled = () => setShow(false);
    window.addEventListener('appinstalled', onInstalled);

    setIos(isIos());
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    if (alreadyInstalled()) return;

    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISSED) === '1';
    } catch {
      // Private mode throws on access. Treat it as "not dismissed" and let
      // the banner appear; it is still dismissible for this session.
    }
    if (dismissed) return;

    const t = setTimeout(() => setShow(true), DELAY_MS);
    return () => clearTimeout(t);
  }, [open]);

  const dismiss = useCallback(() => {
    setShow(false);
    setHowTo(false);
    try {
      localStorage.setItem(DISMISSED, '1');
    } catch {
      /* nothing to remember it in; the state above still hides it */
    }
  }, []);

  const install = useCallback(async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
      dismiss();
      return;
    }
    setHowTo(true);
  }, [deferred, dismiss]);

  // Nothing to offer: not iOS, and the browser never said it could install.
  if (!show || (!deferred && !ios)) return null;

  return (
    <div className="vg-install" role="dialog" aria-label="Keep this invitation on your phone">
      <span className="vg-install__icon" aria-hidden="true">
        <Icon name="i-phone" />
      </span>

      <div className="vg-install__body">
        {howTo ? (
          <p className="vg-install__text">
            Tap <strong>Share</strong> at the bottom of Safari, then{' '}
            <strong>Add to Home Screen</strong>.
          </p>
        ) : (
          <>
            <p className="vg-install__title">Keep this on your phone</p>
            <p className="vg-install__text">
              Add the invitation to your home screen — it opens instantly, even
              without a signal.
            </p>
          </>
        )}
      </div>

      {!howTo && (
        <button type="button" className="vg-install__add" onClick={install}>
          Add
        </button>
      )}
      <button
        type="button"
        className="vg-install__close"
        onClick={dismiss}
        aria-label="Not now"
      >
        ✕
      </button>
    </div>
  );
}
