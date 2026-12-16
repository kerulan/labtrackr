type Site = {
  readonly name: string;
  readonly url: string;
  readonly githubUrl: string;
  readonly authorGithubUrl: string;
  readonly linkedinUrl: string | null;
  readonly suggestUrl: string;
};

export const SITE: Site = {
  name: "LabTrackr",
  url: "https://labtrackr.vercel.app",
  githubUrl: "https://github.com/kerulan/labtrackr",
  authorGithubUrl: "https://github.com/kerulan",
  linkedinUrl: null,
  suggestUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfn7bJqT9NQ9PAkHqOOFAgUXDjRPc47stEAvpowjOprcxcPyg/viewform",
};
