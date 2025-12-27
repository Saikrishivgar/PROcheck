"use client";

import { useRef, useState } from "react";

type FileItem = {
  name: string;
  isDirectory: boolean;
};

type Result = {
  totalFiles: number;
  totalFolders: number;
  files: FileItem[];
};

export default function Page() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [repoUrl, setRepoUrl] = useState("");

  const handleZipUpload = async (file: File) => {
    try {
      setStatus("Analyzing ZIP...");
      setResult(null);

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setResult(data);
      setStatus("ZIP analysis complete");
    } catch (err) {
      console.error(err);
      setStatus("ZIP analysis failed");
    }
  };

  const handleGitHubAnalyze = async () => {
    try {
      if (!repoUrl.startsWith("https://github.com/")) {
        setStatus("Invalid GitHub URL");
        return;
      }

      setStatus("Analyzing GitHub repository...");
      setResult(null);

      const res = await fetch("/api/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setResult({
        totalFiles: data.totalFiles,
        totalFolders: data.totalFolders,
        files: data.files.map((f: any) => ({
          name: f.name,
          isDirectory: f.type === "dir",
        })),
      });

      setStatus("GitHub analysis complete");
    } catch (err) {
      console.error(err);
      setStatus("GitHub analysis failed");
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <div className="w-full max-w-xl space-y-8 text-center">

        <h1 className="text-6xl font-bold">PROcheck</h1>
        <p className="text-gray-400">AI-powered Project Reviewer</p>

        {/* ZIP Upload */}
        <input
          ref={fileRef}
          type="file"
          accept=".zip"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleZipUpload(file);
            e.target.value = "";
          }}
        />

        <button
          onClick={() => fileRef.current?.click()}
          className="w-full py-3 bg-white text-black rounded-xl font-semibold"
        >
          Upload Project ZIP
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 text-gray-500">
          <div className="flex-1 h-px bg-white/10" />
          OR
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* GitHub */}
        <input
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/user/repo"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 outline-none"
        />

        <button
          onClick={handleGitHubAnalyze}
          className="w-full py-3 border border-white/20 rounded-xl"
        >
          Analyze GitHub Repository
        </button>

        {/* Status */}
        {status && <p className="text-sm text-gray-400">{status}</p>}

        {/* Result */}
        {result && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-left">
            <p>📄 Files: {result.totalFiles}</p>
            <p>📁 Folders: {result.totalFolders}</p>

            <div className="mt-2 max-h-32 overflow-y-auto text-sm text-gray-400">
              {result.files.slice(0, 10).map((f, i) => (
                <div key={i}>
                  {f.isDirectory ? "📁" : "📄"} {f.name}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}