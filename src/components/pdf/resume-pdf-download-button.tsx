'use client';

import { Download } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ResumePdfDocument } from "@/components/pdf/resume-pdf-document";
import type { ResumeDocument } from "@/types/resume";

function buildFileName(resume: ResumeDocument) {
  const name = resume.header.data.fullName.trim() || "resume";

  return `${name.replace(/\s+/g, "_").replace(/[^\w\u0400-\u04FF-]/g, "")}.pdf`;
}

export function ResumePdfDownloadButton({
  resume,
}: {
  resume: ResumeDocument;
}) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      const blob = await pdf(<ResumePdfDocument resume={resume} />).toBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = buildFileName(resume);
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button disabled={isDownloading} onClick={handleDownload} variant="outline">
      <Download className="h-4 w-4" />
      {isDownloading ? "Готовим PDF..." : "Скачать PDF"}
    </Button>
  );
}
