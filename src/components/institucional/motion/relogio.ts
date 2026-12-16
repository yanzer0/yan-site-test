// The swarm's clock. Every tween of the swarm lives in one paused timeline and the scroll moves its time forward:
// the reader's scroll is what makes the agents work, so nobody scrolls past a half-built section. Once the build is
// done the clock runs on real time, so the idle agents keep wandering.
import { gsap } from "gsap";

let mestre: gsap.core.Timeline | null = null;

/** Adopts a tween into the swarm clock, when there is one. */
function adota<T extends gsap.core.Animation>(a: T): T {
  if (mestre) mestre.add(a, mestre.time());
  return a;
}

export const relogio = {
  usa(tl: gsap.core.Timeline | null): void {
    mestre = tl;
  },
  agora(): number {
    return mestre ? mestre.time() : gsap.globalTimeline.time();
  },
  to(alvo: gsap.TweenTarget, vars: gsap.TweenVars): gsap.core.Tween {
    return adota(gsap.to(alvo, vars));
  },
  fromTo(alvo: gsap.TweenTarget, de: gsap.TweenVars, para: gsap.TweenVars): gsap.core.Tween {
    return adota(gsap.fromTo(alvo, de, para));
  },
  timeline(): gsap.core.Timeline {
    return adota(gsap.timeline());
  },
  depois(s: number, fn: () => void): gsap.core.Tween {
    return adota(gsap.delayedCall(s, fn));
  },
};
