type Rule = { readonly allow: boolean; readonly pattern: string };
type Group = { readonly agents: ReadonlyArray<string>; readonly rules: ReadonlyArray<Rule> };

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
        if (current !== undefined && current.rules.length === 0) {
          return [...groups.slice(0, -1), { agents: [...current.agents, agent], rules: [] }];
        }
        return [...groups, { agents: [agent], rules: [] }];
      }
      if ((line.field === "allow" || line.field === "disallow") && current !== undefined && line.value !== "") {
        const rule = { allow: line.field === "allow", pattern: line.value };
        return [...groups.slice(0, -1), { agents: current.agents, rules: [...current.rules, rule] }];
      }
      return groups;
    }, []);

const rulesFor = (groups: ReadonlyArray<Group>, agent: string): ReadonlyArray<Rule> => {
  const name = agent.toLowerCase();
  const own = groups.filter((group) => group.agents.some((token) => token !== "*" && token !== "" && name.includes(token)));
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
