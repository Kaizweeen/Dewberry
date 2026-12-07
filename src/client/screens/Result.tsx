import { navigateTo } from '@devvit/web/client';
import { useEffect, useRef, useState } from 'react';
import { ApiFailure, api } from '../api';
import { DrawingArt } from '../draw/DrawingArt';
import type { PetId } from '../../shared/pets';
import type { DayView } from '../../shared/types';
import { postUrl } from '../../shared/winners';
import { streakText } from '../text';
import { Icon, Origin, PetScene, WIDE_SCENE, useWide } from '../ui';

export function Result(props: {
  view: DayView;
  pet: PetId;
  onGiveHearts: () => void;
  onHome: () => void;
  onClosed: () => void;
  onRemoved: () => void;
}) {
  const { view } = props;
  const left = view.heartsLeft;
  // Removing asks first: one press explains what happens, the next one deletes.
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const removing = useRef(false);
  // The question starts on the safe answer, for keyboard and screen reader users.
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (asking) keep.current?.focus();
  }, [asking]);

  const remove = async () => {
    if (removing.current) return;
    removing.current = true;
    try {
      const result = await api.removeEntry();
      // 'missing' means the drawing is already gone, which is what was asked.
      if (result.ok || result.error === 'missing') props.onRemoved();
      else props.onClosed();
    } catch (err) {
      setNote(
        err instanceof ApiFailure
          ? err.message
          : 'Something went wrong. Try again.'
      );
      setAsking(false);
    } finally {
      removing.current = false;
    }
  };

  // Like the pet's home: on the wide stage the scene stands in the left half
  // and the panel fills the right half, with a bigger easel.
  const wide = useWide();
  const at = wide ? WIDE_SCENE : { x: 0, y: 0 };
  const panel = wide
    ? { left: 412, top: 52, width: 376, height: 436 }
    : { left: 12, top: 216, width: 351, height: 368 };
  // The owner's easel is 32 x 32 art pixels, drawn at 5 times on the phone and
  // 6 times on the wide stage. The drawing sits in its canvas.
  const e = wide
    ? { size: 192, left: 41, top: 43, art: 110 }
    : { size: 160, left: 34, top: 36, art: 92 };
  return (
    <>
      <Origin x={at.x} y={at.y}>
        <PetScene
          pet={props.pet}
          fullness={view.fullness}
          placed={view.placed}
          name={view.petName}
        />
      </Origin>
      <button
        className="artbtn"
        style={{ left: 12, top: 12, width: 44, height: 44 }}
        aria-label="Home"
        onClick={props.onHome}
      >
        <img src="/art/home-btn.png" alt="" />
      </button>
      {view.winnersPostId !== null && (
        <button
          className="px btn t12"
          style={{ left: 64, top: 12, width: 132, height: 44 }}
          onClick={() => navigateTo(postUrl(view.winnersPostId ?? ''))}
        >
          Yesterday's winners
        </button>
      )}
      <div className="px tab t16" style={{ right: 12, top: 12 }}>
        <span>Day {view.day}</span>
      </div>
      <div className="px" style={panel}>
        <div className="stack" style={{ padding: '20px 16px 16px' }}>
          <h1 className="t32 display">
            {asking ? 'Remove your drawing?' : 'Your drawing is in'}
          </h1>
          <div
            style={{
              display: 'flex',
              gap: 12,
              marginTop: 12,
              alignItems: 'flex-start',
            }}
          >
            {/* The owner's easel (32 x 32 art pixels) at 5 times. Its canvas is
                x 15 to 145, y 35 to 130, and the drawing sits inside it. */}
            <div
              style={{
                position: 'relative',
                flex: 'none',
                width: e.size,
                height: e.size,
              }}
            >
              <img
                src="/art/easel.png"
                alt=""
                style={{ left: 0, top: 0, width: e.size, height: e.size }}
              />
              <span
                className="art"
                style={{
                  position: 'absolute',
                  left: e.left,
                  top: e.top,
                  width: e.art,
                  height: e.art,
                }}
              >
                {view.myEntry !== null && (
                  <DrawingArt
                    bare
                    replay
                    entry={view.myEntry}
                    label="Your drawing"
                  />
                )}
              </span>
            </div>
            <div className="t16" style={{ display: 'grid', gap: 8 }}>
              {asking ? (
                <p role="status">
                  It will be deleted for good. You cannot draw again today.
                </p>
              ) : (
                <>
                  <p className="count t24">
                    <Icon name="heart" width={28} height={24} />
                    {view.myHearts}
                    <span className="t16">so far</span>
                  </p>
                  <p>{streakText(view.streak)}</p>
                  {note === null ? (
                    <p>Results at 12:00 UTC.</p>
                  ) : (
                    <p role="alert">{note}</p>
                  )}
                  {/* The rare one, so it is the small grey one. */}
                  <button
                    className="px in btn t12"
                    style={{ height: 44 }}
                    onClick={() => {
                      setNote(null);
                      setAsking(true);
                    }}
                  >
                    Remove drawing
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="grow"></div>
          {asking ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
              }}
            >
              <button
                className="px in btn t24"
                style={{ height: 60 }}
                onClick={() => void remove()}
              >
                Remove
              </button>
              {/* Keeping is the safe answer, so it is the cream one. */}
              <button
                className="px in btn primary t24"
                style={{ height: 60 }}
                ref={keep}
                onClick={() => setAsking(false)}
              >
                Keep it
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 60px',
                gap: 8,
              }}
            >
              <button
                className="px in btn primary t24"
                style={{ height: 60 }}
                disabled={left === 0}
                onClick={props.onGiveHearts}
              >
                {left === 0
                  ? 'All hearts given'
                  : `Give ${left} ${left === 1 ? 'heart' : 'hearts'}`}
              </button>
              <button
                className="px in btn"
                style={{ height: 60 }}
                aria-label="Comments"
                onClick={() => navigateTo(postUrl(view.postId))}
              >
                <Icon name="comment" width={28} height={28} />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
