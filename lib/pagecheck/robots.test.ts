import { describe, expect, it } from "vitest";
import { robotsAllows, robotsPolicy } from "./robots.ts";

const AGENT = "labtrackr-page-check";

describe("robotsAllows", () => {
  it("allows everything when there is no robots.txt content", () => {
    expect(robotsAllows("", "/anything", AGENT)).toBe(true);
  });

  it("blocks paths under a Disallow prefix for the wildcard agent", () => {
    const robots = "User-agent: *\nDisallow: /private/\n";
    expect(robotsAllows(robots, "/private/page", AGENT)).toBe(false);
    expect(robotsAllows(robots, "/public/page", AGENT)).toBe(true);
  });

  it("treats an empty Disallow as allow-all", () => {
    expect(robotsAllows("User-agent: *\nDisallow:\n", "/x", AGENT)).toBe(true);
  });

  it("lets the longest matching rule win, with Allow beating Disallow on a tie", () => {
    const robots = "User-agent: *\nDisallow: /work\nAllow: /work/studentships\n";
    expect(robotsAllows(robots, "/work/studentships/summer", AGENT)).toBe(true);
    expect(robotsAllows(robots, "/work/other", AGENT)).toBe(false);
    expect(robotsAllows("User-agent: *\nDisallow: /a\nAllow: /a\n", "/a", AGENT)).toBe(true);
  });

  it("uses the group for our own agent instead of the wildcard group when there is one", () => {
    const robots = "User-agent: *\nDisallow: /\n\nUser-agent: labtrackr-page-check\nDisallow: /secret\n";
    expect(robotsAllows(robots, "/open", AGENT)).toBe(true);
    expect(robotsAllows(robots, "/secret/x", AGENT)).toBe(false);
  });

  it("shares one rule list between consecutive User-agent lines", () => {
    const robots = "User-agent: googlebot\nUser-agent: labtrackr-page-check\nDisallow: /nope\n";
    expect(robotsAllows(robots, "/nope", AGENT)).toBe(false);
  });

  it("ignores groups for other agents, comments and unknown fields", () => {
    const robots = "# hello\nUser-agent: badbot # note\nDisallow: /\nSitemap: https://x.org/s.xml\n\nUser-agent: *\nCrawl-delay: 5\n";
    expect(robotsAllows(robots, "/page", AGENT)).toBe(true);
  });

  it("supports * wildcards and a $ end anchor", () => {
    const robots = "User-agent: *\nDisallow: /*.pdf$\nDisallow: /tmp*/cache\n";
    expect(robotsAllows(robots, "/files/a.pdf", AGENT)).toBe(false);
    expect(robotsAllows(robots, "/files/a.pdf?x=1", AGENT)).toBe(true);
    expect(robotsAllows(robots, "/tmp1/cache", AGENT)).toBe(false);
  });

  it("matches agent names and field names without caring about case", () => {
    const robots = "USER-AGENT: LabTrackr-Page-Check\nDISALLOW: /x\n";
    expect(robotsAllows(robots, "/x", AGENT)).toBe(false);
  });

  it("handles Windows line endings", () => {
    expect(robotsAllows("User-agent: *\r\nDisallow: /a\r\n", "/a/b", AGENT)).toBe(false);
  });

  it("lets an empty Disallow close a group so the next User-agent starts a new one", () => {
    const robots = "User-agent: labtrackr-page-check\nDisallow:\nUser-agent: *\nDisallow: /\n";
    expect(robotsAllows(robots, "/page", AGENT)).toBe(true);
    expect(robotsAllows("User-agent: foo\nDisallow:\nUser-agent: *\nDisallow: /\n", "/page", AGENT)).toBe(false);
  });

  it("matches user-agent names exactly, not as a part of ours", () => {
    expect(robotsAllows("User-agent: labtrackr\nDisallow: /\n", "/page", AGENT)).toBe(true);
    expect(robotsAllows("User-agent: page\nDisallow: /\n", "/page", AGENT)).toBe(true);
    expect(robotsAllows("User-agent: labtrackr-page-check\nDisallow: /\n", "/page", AGENT)).toBe(false);
  });
});

describe("robotsPolicy", () => {
  it("uses the file when it loaded", () => {
    expect(robotsPolicy(200, "User-agent: *\nDisallow: /a")).toEqual({
      reachable: true,
      text: "User-agent: *\nDisallow: /a",
    });
  });

  it("allows everything when the site has no robots.txt (4xx)", () => {
    expect(robotsPolicy(404, "not found")).toEqual({ reachable: true, text: "" });
    expect(robotsPolicy(403, "")).toEqual({ reachable: true, text: "" });
  });

  it("treats a server error or a timeout as unreachable, which means do not crawl", () => {
    expect(robotsPolicy(503, "")).toEqual({ reachable: false });
    expect(robotsPolicy(500, "")).toEqual({ reachable: false });
    expect(robotsPolicy(null, "")).toEqual({ reachable: false });
  });
});
