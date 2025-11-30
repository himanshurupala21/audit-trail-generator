import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data/versions.json");

export async function GET() {
  let data = [];
  if (fs.existsSync(filePath)) {
    try {
      data = JSON.parse(fs.readFileSync(filePath, "utf8") || "[]");
    } catch (err) {
      data = [];
    }
  }
  return NextResponse.json(data);
}
