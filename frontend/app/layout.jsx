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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
