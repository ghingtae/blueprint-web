import bash from "highlight.js/lib/languages/bash";
import groovy from "highlight.js/lib/languages/groovy";
import java from "highlight.js/lib/languages/java";
import kotlin from "highlight.js/lib/languages/kotlin";
import properties from "highlight.js/lib/languages/properties";
import python from "highlight.js/lib/languages/python";
import rust from "highlight.js/lib/languages/rust";
import swift from "highlight.js/lib/languages/swift";
import typescript from "highlight.js/lib/languages/typescript";
import toml from "highlight.js/lib/languages/ini";
import json from "highlight.js/lib/languages/json";
import yaml from "highlight.js/lib/languages/yaml";
import hljs from "highlight.js/lib/core";

const languages = { bash, groovy, java, kotlin, properties, python, rust, swift, typescript, toml, json, yaml };
for (const [name, language] of Object.entries(languages)) hljs.registerLanguage(name, language);
hljs.registerAliases(["ts", "tsx", "js", "jsx", "javascript"], { languageName: "typescript" });
hljs.registerAliases(["sh", "shell"], { languageName: "bash" });

/** 색을 입힌 HTML 을 돌려준다. 글자는 highlight.js 가 이스케이프한다. 모르는 언어면 null 이다. */
export function highlight(code: string, language: string): string | null {
  return hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : null;
}
