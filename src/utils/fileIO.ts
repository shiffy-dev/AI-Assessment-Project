import * as fs from "fs";

export function loadJSON(path: string) {
  return JSON.parse(fs.readFileSync(path, "utf-8"));
}

export function loadText(path: string) {
  return fs.readFileSync(path, "utf-8");
}

export function writeJSON(path: string, data: any) {
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

export function writeText(path: string, data: string) {
  fs.writeFileSync(path, data);
}
