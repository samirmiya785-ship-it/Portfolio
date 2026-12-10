import '../src/styles.css';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '600', '800'],
});

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata = {
  title: 'Sameer Miya — Full-Stack Developer, UI/UX & Graphic Designer',
  description: 'I build MERN apps with AI integration, RAG pipelines and minimal dark interfaces that solve real-world problems.',
  openGraph: {
    title: 'Sameer Miya — Full-Stack Developer & Designer',
    description: 'MERN + AI builder. Projects: ez-learningAI, Nagar-Ek and Jarvis.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${instrument.variable}`}>
      <head>
        <meta name="theme-color" content="#0a0a0c" />
        <link rel="preload" as="image" href="/img/l.webp" type="image/webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
