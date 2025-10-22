


import { slugify } from "./utils.js";


export function exportCapsuleJSON(capsule) {
  const filename = slugify(capsule.meta.title || "capsule") + ".json";
  const blob = new Blob([JSON.stringify(capsule, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}


export async function importCapsuleFile(file) {
  const text = await file.text();
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON format.");
  }

  if (obj.schema !== "pocket-classroom/v1")
    throw new Error("Invalid schema version.");
  if (!obj.meta || !obj.meta.title)
    throw new Error("Missing required fields in capsule metadata.");

  return obj;
}
