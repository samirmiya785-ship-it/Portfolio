import '../src/styles.css';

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
    <html lang="en">
      <head>
        <meta name="theme-color" content="#0a0a0c" />
        <link rel="preload" as="image" href="/img/l.webp" type="image/webp" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
