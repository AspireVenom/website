import type { ReactNode } from "react";
import ReadingProgress from "@/app/components/ReadingProgress";
import "./blog.css";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="blog-shell">
      <ReadingProgress />
      <nav className="blog-nav" aria-label="Blog">
        <a className="blog-back" href="https://www.dalvarino.net/">← dalvarino.net</a>
      </nav>
      {children}
    </div>
  );
}
