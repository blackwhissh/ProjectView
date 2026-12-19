import "@fontsource-variable/inter";
import "@xyflow/react/dist/style.css";
import "./style.css";
export const metadata = {
  title: "Project Universe",
  description:
    "Explore the architecture, features and history of your repositories.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
