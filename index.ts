import fs from "node:fs";
import { diffLines } from "diff";

const protoFiles = fs.readdirSync("./proto");

const data = protoFiles.map((file) => {
  const version = file.replace("sc_telemetry_", "").replace(".proto", "");
  const filedata = fs.readFileSync(`./proto/${file}`, { encoding: "utf8", flag: "r" });
  return { version, filedata };
});

function compare(v1: any, v2: any) {
  let [major1, minor1, patch1] = v1.version.split(".").map(Number);
  let [major2, minor2, patch2] = v2.version.split(".").map(Number);
  if (major1 > major2) {
    return -1;
  } else if (major2 > major1) {
    return 1;
  } else if (minor1 > minor2) {
    return -1;
  } else if (minor2 > minor1) {
    return 1;
  } else if (patch1 > patch2) {
    return -1;
  } else if (patch2 > patch1) {
    return 1;
  } else {
    return 0;
  }
}

data.sort(compare);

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
