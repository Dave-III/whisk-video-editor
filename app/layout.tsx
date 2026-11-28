import "./globals.css"

export const metadata = {
  title: "Whisk Render | Double Dusk",
  description: "Create and publish polished Whisk gameplay renders.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}