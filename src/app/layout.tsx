import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Navbar } from "@/components/layout/navbar";
import { ConditionalFooter } from "@/components/layout/conditional-footer";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DentalCare AI – Trợ lý chăm sóc răng miệng thông minh",
    template: "%s | DentalCare AI",
  },
  description:
    "Ứng dụng trí tuệ nhân tạo hỗ trợ kiến thức nha khoa, hướng dẫn vệ sinh răng miệng, lập kế hoạch chăm sóc cá nhân, theo dõi thói quen và sàng lọc dấu hiệu cần thăm khám nha sĩ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen flex flex-col font-sans">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 flex flex-col min-h-0">{children}</main>
          <ConditionalFooter />
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              className: "rounded-xl font-sans",
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
