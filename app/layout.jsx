import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-800.css";
import "@fontsource/bungee/latin-400.css";
import "./style.css";
export const metadata = {
  title: "AirSlice • Fruit Frenzy",
  description:
    "Slice flying fruit with your hands in this 60-second arcade challenge.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
