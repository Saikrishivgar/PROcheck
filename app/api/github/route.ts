import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const repoUrl: string = body.repoUrl;

    // ---- Validate URL ----
    if (!repoUrl || !repoUrl.startsWith("https://github.com/")) {
      return NextResponse.json(
        { error: "Invalid GitHub repository URL" },
        { status: 400 }
      );
    }

    // ---- Extract owner & repo ----
    const cleaned = repoUrl.replace(/\.git$/, "");
    const parts = cleaned.replace("https://github.com/", "").split("/");

    if (parts.length < 2) {
      return NextResponse.json(
        { error: "Invalid GitHub repository format" },
        { status: 400 }
      );
    }

    const [owner, repo] = parts;

    // ---- GitHub API URL ----
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents`;

    // ---- Headers ----
    const headers: HeadersInit = {
      "Accept": "application/vnd.github+json",
      "User-Agent": "PROcheck-App",
    };

    // Attach token ONLY if available
    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    // ---- Fetch GitHub ----
    const res = await fetch(apiUrl, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("GitHub API Error:", res.status, errorText);

      return NextResponse.json(
        {
          error: "GitHub API rejected request",
          status: res.status,
        },
        { status: res.status }
      );
    }

    const data = await res.json();

    // ---- Response ----
    return NextResponse.json({
      totalFiles: data.filter((f: any) => f.type === "file").length,
      totalFolders: data.filter((f: any) => f.type === "dir").length,
      files: data.map((f: any) => ({
        name: f.name,
        type: f.type,
      })),
    });

  } catch (error) {
    console.error("GitHub Analysis Fatal Error:", error);
    return NextResponse.json(
      { error: "GitHub analysis failed" },
      { status: 500 }
    );
  }
}