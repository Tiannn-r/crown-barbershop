import './globals.css';

export const metadata = {
  title: 'Crown Barbershop | Luxury Grooming Studio',
  description:
    'Studio potong rambut pria profesional, modern haircut, precision skin fade, dan luxury beard styling.',
  keywords: ['barbershop', 'potong rambut pria', 'haircut', 'fade', 'grooming', 'crown barbershop'],
  authors: [{ name: 'Crown Barbershop' }],
  icons: {
    icon: '/images/crown.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Poppins:wght@500;600;700;800&family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-dark-950 text-gray-100 flex flex-col">
        {children}
      </body>
    </html>
  );
}
