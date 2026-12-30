import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { buildSoftwareApplicationJsonLd } from "@/lib/safeExport.mjs"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

const appJsonLd = buildSoftwareApplicationJsonLd({
  name: "IPSUM — Sistema de Gestión Financiera (Versionmil)",
  url: "https://versionmil.vercel.app",
  description:
    "Aplicación web de control financiero, movimientos contables, presupuestos por proyectos de construcción, plantillas operativas y analítica gráfica.",
  featureList: [
    "Control mensual y anual de movimientos financieros",
    "Gestión de proyectos constructivos y plantillas reutilizables",
    "Analítica gráfica y exportación segura CSV / %PDF-1.4 con sello SHA-256",
  ],
})

export const metadata: Metadata = {
  title: "Sistema de Gestión Financiera",
  description: "Aplicación de gestión de movimientos y proyectos",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className={`font-sans antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
