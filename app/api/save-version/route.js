import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const filePath = path.join(process.cwd(), "data/versions.json");

// helper: normalize text -> lowercase, remove punctuation, collapse spaces
function normalizeText(s = "") {
  return s
    .replace(/[^\w\s]|_/g, "")       // remove punctuation
    .replace(/\s+/g, " ")           // collapse whitespace
    .trim()
    .toLowerCase();
}

// helper: split into words and filter empties
function wordsFrom(text) {
  if (!text) return [];
  return normalizeText(text).split(" ").filter(Boolean);
}

export async function POST(request) {
  const { content } = await request.json();
  const newContent = content ?? "";

  let data = [];
  if (fs.existsSync(filePath)) {
    try {
      data = JSON.parse(fs.readFileSync(filePath, "utf8") || "[]");
    } catch (err) {
      data = [];
    }
  }

  const previous = data.length ? data[data.length - 1] : null;
  const oldContent = previous?.content ?? "";

  // If content hasn't changed, return current data (avoid duplicate entries)
  if (normalizeText(oldContent) === normalizeText(newContent)) {
    return NextResponse.json(data);
  }

  const oldWords = wordsFrom(oldContent);
  const newWords = wordsFrom(newContent);

  // compute added/removed using sets for uniqueness
  const oldSet = new Set(oldWords);
  const newSet = new Set(newWords);

  const addedWords = [...newSet].filter(w => !oldSet.has(w));
  const removedWords = [...oldSet].filter(w => !newSet.has(w));

  const entry = {
    id: uuidv4(),
    timestamp: new Date().toLocaleString(),
    addedWords,
    removedWords,
    oldLength: oldWords.length,
    newLength: newWords.length,
    content: newContent
  };

  data.push(entry);

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");

  return NextResponse.json(data);
}
