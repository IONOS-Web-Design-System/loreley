// A stored IONOS large composition, as a prod run wrote it (agent-svc gates fixture lg4-ix-expand). Import paths are
// rewritten from ./uds/ionos/ to the templates' own tree; ThemeProvider (an app package) is dropped. Kept OUTSIDE the
// templates' tsconfig includes: storedLarge.test.ts typechecks it on its own.
import React from 'react';
import { staticFile } from 'remotion';
import { svgData as heartIcon } from '@ionos-web-design-system/icon/system/filled-heart';
import { type VariantProps } from './schema';
import { MomentLayout } from '../product-pop-out/ionos/MomentLayout';
import { BrowserWindow } from '../product-pop-out/ionos/BrowserWindow';
import { FocusCard } from '../product-pop-out/ionos/FocusCard';
import { SiteHero } from '../product-pop-out/ionos/siteLayouts';
import { AccordionRows } from '../product-pop-out/ionos/interactions';
import { useMomentCursor } from '../product-pop-out/ionos/MomentCursor';
const HeadRow: React.FC<{
    name: string;
    line: string;
}> = ({ name, line }) => (<div>
    <div>
      <div />
    </div>
    <div>
      <div>
        {name}
      </div>
      <div>
        {line}
      </div>
    </div>
  </div>);
const CURSOR_POINTS = [
    { x: 168, y: 84, at: 0.38, act: 'click' },
] as const;
export const MyComposition: React.FC<VariantProps> = ({ brand, platform, colorScheme, texts, transparent, }) => {
    const { domain = 'physio-am-markt.de', siteName = 'Physio am Markt', siteHeadline = 'Bewegung & Therapie im Zentrum', siteCta = 'Termin vereinbaren', cardTitle = 'Behandlungen', cardSubline = 'Leistungen, Ablauf & Kosten im Überblick', row1Title = 'Manuelle Therapie', row1Body = '30 Min. · Gelenkmobilisation · 45 €', row2Title = 'Klassische Krankengymnastik', row2Body = '25 Min. · Aktive Übungen · 38 €', row3Title = 'Wärme- & Fangoanwendung', row3Body = '20 Min. · Tiefenwärme · 24 €', } = texts;
    const [clickPt] = useMomentCursor(CURSOR_POINTS);
    const openProgress = Math.min(1, (clickPt?.since ?? 0) / 6);
    const isExpanded = (clickPt?.done ?? false) || openProgress > 0;
    return (<div data-brand={brand} data-platform={platform} data-color-scheme={colorScheme}>
      <>
        <MomentLayout layout="frame" transparent={transparent} context={(b) => (<BrowserWindow url={domain} width={b.w} height={b.h}>
              <SiteHero name={siteName} headline={siteHeadline} cta={siteCta}/>
            </BrowserWindow>)} focus={(b) => (<FocusCard ai={false} width={b.w} height={b.h}>
              <HeadRow name={cardTitle} line={cardSubline}/>
              <AccordionRows rows={[
                { title: row1Title, body: row1Body },
                { title: row2Title, body: row2Body },
                { title: row3Title, body: row3Body },
            ]} openIndex={isExpanded ? 0 : -1} open={openProgress}/>
            </FocusCard>)} marker="none" cursor={{
            points: CURSOR_POINTS,
            src: staticFile('cursor.png'),
            rest: { x: 299, y: 182 },
        }}/>
      </>
    </div>);
};
