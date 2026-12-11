import { SITE } from "@/lib/site";

const linkClass = "rounded underline-offset-2 hover:underline";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
        <span>Built by Miguel</span>
        <a href={SITE.authorGithubUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          GitHub
        </a>
        {SITE.linkedinUrl === null ? null : (
          <a href={SITE.linkedinUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
            LinkedIn
          </a>
        )}
        <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          Source code
        </a>
        <a href={SITE.suggestUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          Suggest a listing
        </a>
      </div>
    </footer>
  );
}
