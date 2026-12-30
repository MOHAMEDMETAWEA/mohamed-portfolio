// A short fade as a page takes over. A template remounts on every navigation, so this runs once per
// page change and nothing else: opacity only, no movement, no layout shift, and it is skipped
// entirely when the visitor has asked for reduced motion.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-fade">{children}</div>;
}
