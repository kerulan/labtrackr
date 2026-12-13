type Rule = { readonly allow: boolean; readonly pattern: string };
type Group = { readonly agents: ReadonlyArray<string>; readonly rules: ReadonlyArray<Rule>; readonly closed: boolean };

const parseLine = (line: string) => {
  const content = line.replace(/#.*$/, "").trim();
  const colon = content.indexOf(":");
  if (colon < 0) return null;
  return { field: content.slice(0, colon).trim().toLowerCase(), value: content.slice(colon + 1).trim() };
};

const parseGroups = (robotsTxt: string): ReadonlyArray<Group> =>
  robotsTxt
    .split(/\r?\n/)
    .map(parseLine)
    .reduce<ReadonlyArray<Group>>((groups, line) => {
      if (line === null) return groups;
      const current = groups.at(-1);
      if (line.field === "user-agent") {
        const agent = line.value.toLowerCase();
        if (current !== undefined && !current.closed) {
          return [...groups.slice(0, -1), { ...current, agents: [...current.agents, agent] }];
        }
        return [...groups, { agents: [agent], rules: [], closed: false }];
      }
      if ((line.field === "allow" || line.field === "disallow") && current !== undefined) {
        const added = line.value === "" ? [] : [{ allow: line.field === "allow", pattern: line.value }];
        return [...groups.slice(0, -1), { ...current, rules: [...current.rules, ...added], closed: true }];
      }
      return groups;
    }, []);

const rulesFor = (groups: ReadonlyArray<Group>, agent: string): ReadonlyArray<Rule> => {
  const name = agent.toLowerCase();
  const own = groups.filter((group) => group.agents.includes(name));
  const chosen = own.length > 0 ? own : groups.filter((group) => group.agents.includes("*"));
  return chosen.flatMap((group) => group.rules);
};

const patternToRegex = (pattern: string) => {
  const anchored = pattern.endsWith("$");
  const body = (anchored ? pattern.slice(0, -1) : pattern).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${body}${anchored ? "$" : ""}`);
};

export const robotsAllows = (robotsTxt: string, path: string, agent: string): boolean => {
  const matching = rulesFor(parseGroups(robotsTxt), agent).filter((rule) => patternToRegex(rule.pattern).test(path));
  const best = matching.reduce<Rule | null>((winner, rule) => {
    if (winner === null || rule.pattern.length > winner.pattern.length) return rule;
    if (rule.pattern.length === winner.pattern.length && rule.allow) return rule;
    return winner;
  }, null);
  return best === null || best.allow;
};

export type RobotsPolicy = { readonly reachable: true; readonly text: string } | { readonly reachable: false };

export const robotsPolicy = (status: number | null, body: string): RobotsPolicy => {
  if (status === null || status >= 500) return { reachable: false };
  return { reachable: true, text: status >= 200 && status < 300 ? body : "" };
};
