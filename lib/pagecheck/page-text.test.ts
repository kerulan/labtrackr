import { describe, expect, it } from "vitest";
import { pageText } from "./page-text.ts";

describe("pageText", () => {
  it("drops script, style, noscript and svg blocks with their contents", () => {
    const html = `<html><head><style>.a{color:red}</style><script>var deadline = "1 January 2030";</script></head>
      <body><noscript>Enable JS</noscript><svg><title>logo</title></svg><p>Hello</p></body></html>`;
    expect(pageText(html)).toBe("Hello");
  });

  it("drops comments and turns tags into spaces so words do not run together", () => {
    expect(pageText("<!-- hidden --><h1>Summer</h1><p>studentships</p>")).toBe("Summer studentships");
  });

  it("decodes the common entities", () => {
    const html = "<p>Fish &amp; chips&nbsp;&ndash; &quot;open&quot; &lt;now&gt; it&#39;s here &mdash; really</p>";
    expect(pageText(html)).toBe(`Fish & chips – "open" <now> it's here — really`);
  });

  it("decodes numeric entities", () => {
    expect(pageText("<p>it&#x27;s &#8211; ok</p>")).toBe("it's – ok");
  });

  it("collapses whitespace and trims", () => {
    expect(pageText("  <div>\n\n  Applications\t open  </div>\n")).toBe("Applications open");
  });

  it("does not decode &amp;lt; twice", () => {
    expect(pageText("<p>&amp;lt;</p>")).toBe("&lt;");
  });

  it("ignores upper-case tags", () => {
    expect(pageText("<SCRIPT>x()</SCRIPT><P>Hi</P>")).toBe("Hi");
  });
});
