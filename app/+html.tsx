import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>Muvra — Offline Strength &amp; Hypertrophy Tracker</title>
        <meta
          name="description"
          content="Muvra is a 100% local offline-first strength training tracker with muscle recovery mapping, progressive overload, and bilingual ES/EN support."
        />
        <meta name="theme-color" content="#09090B" />

        {/* OpenGraph */}
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Muvra — Offline Strength &amp; Hypertrophy Tracker"
        />
        <meta
          property="og:description"
          content="Track workouts, muscle fatigue, progression, and local JSON/CSV backups with zero cloud lock-in."
        />

        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta
          name="twitter:title"
          content="Muvra — Offline Strength &amp; Hypertrophy Tracker"
        />
        <meta
          name="twitter:description"
          content="100% local offline-first strength training tracker with muscle recovery mapping."
        />

        <ScrollViewStyleReset />
      </head>
      <body style={{ backgroundColor: '#09090B' }}>{children}</body>
    </html>
  );
}
