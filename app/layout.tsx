import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import Shell from "./shell";
export const metadata = {
  title: "CareSync • Specialist care",
  description: "Compare consultation fees and appointment times for clinic visits and video calls in Bangladesh.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
