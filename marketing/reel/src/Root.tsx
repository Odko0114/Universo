import React from 'react';
import { Composition } from 'remotion';
import { Reel, TOTAL } from './Reel';
import { Doc, DOC_TOTAL } from './Doc';
import { GenreReel, EPISODES, epTotal } from './Genre';
import { Sieve, SIEVE_TOTAL } from './Sieve';
import { Envelope, ENV_TOTAL } from './Envelope';
import { Press, PRESS_TOTAL } from './Press';
import { Fit, FIT_TOTAL } from './Fit';
import { Story, StoryCover, STORY_TOTAL } from './Story';
import { Viral, VIRALS } from './Viral';
export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
    <Composition id="Doc" component={Doc} width={1080} height={1920} fps={30} durationInFrames={DOC_TOTAL} />
    <Composition id="Sieve" component={Sieve} width={1080} height={1920} fps={30} durationInFrames={SIEVE_TOTAL} />
    <Composition id="Envelope" component={Envelope} width={1080} height={1920} fps={30} durationInFrames={ENV_TOTAL} />
    <Composition id="Press" component={Press} width={1080} height={1920} fps={30} durationInFrames={PRESS_TOTAL} />
    <Composition id="Fit" component={Fit} width={1080} height={1920} fps={30} durationInFrames={FIT_TOTAL} />
    <Composition id="Story" component={Story} width={1080} height={1920} fps={30} durationInFrames={STORY_TOTAL} />
    <Composition id="StoryCover" component={StoryCover} width={1080} height={1920} fps={30} durationInFrames={1} />
    {VIRALS.map((v) => (
      <Composition key={v.id} id={v.id} component={() => <Viral v={v} />} width={1080} height={1920} fps={30} durationInFrames={v.total} />
    ))}
    {EPISODES.map((e) => (
      <Composition key={e.id} id={e.id} component={() => <GenreReel e={e} />} width={1080} height={1920} fps={30} durationInFrames={epTotal(e)} />
    ))}
  </>
);
