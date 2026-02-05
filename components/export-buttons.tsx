// components/export-buttons.tsx
"use client";

import { useState } from "react";
import { formatExport, type ExportTarget } from "@/lib/export-format";

type Props = {
    rawReply: string;
    projectName?: string;
    periodLabel?: string;
};

function labelFor(target: ExportTarget) {
    if (target === "email") return "Copy Email";
    if (target === "slack") return "Copy Slack";
    return "Copy Jira";
}

export default function ExportButtons({
    rawReply,
    projectName = "PulsePM",
    periodLabel,
}: Props) {
    const [copied, setCopied] = useState<ExportTarget | null>(null);

    async function handleCopy(target: ExportTarget) {
        const text = formatExport(rawReply, target, { projectName, periodLabel });

        await navigator.clipboard.writeText(text);

        setCopied(target);
        window.setTimeout(() => setCopied(null), 1200);
    }

    const btnClass =
        "text-xs px-2 py-1 rounded-md border bg-white hover:bg-gray-50 active:scale-[0.99]";

    return (
        <div className="mt-2 flex flex-wrap gap-2">
            {(["email", "slack", "jira"] as ExportTarget[]).map((t) => (
                <button
                    key={t}
                    type="button"
                    className={btnClass}
                    onClick={() => handleCopy(t)}
                >
                    {copied === t ? "Copied ✓" : labelFor(t)}
                </button>
            ))}
        </div>
    );
}
