import fs from "node:fs";
import { diffLines } from "diff";

const protoFiles = fs.readdirSync("./proto");

const data = protoFiles
  .map((file) => {
    const version = file.replace("sc_telemetry_", "").replace(".proto", "");
    const filedata = fs.readFileSync(`./proto/${file}`, { encoding: "utf8", flag: "r" });
    return { version, filedata };
  })
  .sort()
  .reverse();

console.log(data.map((i) => i.version));

const diff = diffLines(data[0]!.filedata, data[1]!.filedata);

let markdown = "# File Diff\n\n";
markdown += "```diff\n";

diff.forEach((part) => {
  const prefix = part.added ? "+" : part.removed ? "-" : " ";

  const lines = part.value.split("\n");

  lines.forEach((line, index) => {
    if (index < lines.length - 1 || line !== "") {
      markdown += prefix + line + "\n";
    }
  });
});

markdown += "```\n";

fs.writeFileSync(`./diff/diff-v${data[0]?.version}-v${data[1]?.version}.md`, markdown, "utf8");
fs.writeFileSync("./diff/diff-latest.md", markdown, "utf8");
