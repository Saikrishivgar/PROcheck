export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import AdmZip from "adm-zip";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No ZIP file received" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Read ZIP
    const zip = new AdmZip(buffer);
    const entries = zip.getEntries();

    // Extract file info
    const files = entries.map((entry) => ({
      name: entry.entryName,
      isDirectory: entry.isDirectory,
      size: entry.header.size,
    }));

    // Basic analysis
    const totalFiles = files.filter(f => !f.isDirectory).length;
    const totalFolders = files.filter(f => f.isDirectory).length;

    return NextResponse.json({
      message: "ZIP extracted successfully",
      fileName: file.name,
      totalFiles,
      totalFolders,
      files: files.slice(0, 50), // limit output
    });

  } catch (err) {
    console.error("ZIP EXTRACT ERROR:", err);
    return NextResponse.json(
      { error: "Failed to extract ZIP" },
      { status: 500 }
    );
  }
}