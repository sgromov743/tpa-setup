import type { Metadata } from "next";
import ThemeRegistry from "../src/components/ThemeRegistry";
import "./globals.css";

export const metadata: Metadata = {
  title: "Помощник наладчика ТПА",
  description: "Расчёт карты режима литья под давлением под материал, отливку и модель ТПА.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
