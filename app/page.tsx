"use client"
import { useEffect, useState } from "react"
import { getRenderStatus } from "@/services/renderStatusService"
import EditorShell from "@/components/editor/layout/EditorShell"

export default function EditorPage() {

  const [autoSync, setAutoSync] = useState(true)

  const [levelName, setLevelName] = useState("")
  const [runTime, setRunTime] = useState("")
  const [foamPlayer, setFoamPlayer] = useState("")
  const [lunaPlayer, setLunaPlayer] = useState("")

  const [loading, setLoading] = useState(false)
  const [renderSubmitted, setRenderSubmitted] = useState(false)
  const [renderJobId, setRenderJobId] = useState("")

  const [downloadUrl, setDownloadUrl] = useState("")
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [outputFilename, setOutputFilename] = useState("")

  const [renderStage, setRenderStage] = useState("Idle")
  const [renderProgress, setRenderProgress] = useState(0)
  const [renderError, setRenderError] = useState<string | null>(null)

  const [youtubeUploading, setYoutubeUploading] = useState(false)

  const [copied, setCopied] = useState(false)

  const downloadBaseName =
    `${levelName}_${runTime}`
      .replace(/\s+/g, "_")
      .replace(/[^A-Za-z0-9_.-]+/g, "_")
      .replace(/^[_.-]+|[_.-]+$/g, "")
      .slice(0, 100) || "whisk-render"

  async function handleYoutubeUpload() {

    if (!outputFilename) return

    try {

      setYoutubeUploading(true)
      const formData = new FormData()

      formData.append(
        "filename",
        outputFilename
      )

      formData.append(
        "title",
        `${levelName} ${runTime} | Foam: ${foamPlayer} | Luna: ${lunaPlayer}`
      )

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/upload-youtube`,
        {
          method: "POST",
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error("YouTube upload failed")
      }

      const data = await response.json()

      setYoutubeUrl(data.youtube_url)

    } catch (error) {

      console.error(error)

      alert("Failed to upload to YouTube")
    }

    finally {
      setYoutubeUploading(false)
    }
  }

  useEffect(() => {
    if (!renderSubmitted || !renderJobId) return

    let stopped = false

    async function pollStatus() {
      try {
        const status = await getRenderStatus(renderJobId)
        if (stopped) return

        const reportedProgress = Number(status.progress)
        const progress = Number.isFinite(reportedProgress)
          ? Math.max(0, Math.min(100, Math.round(reportedProgress)))
          : 0

        setRenderStage(status.stage || (status.is_rendering ? "Rendering..." : ""))
        setRenderProgress(progress)
        setRenderError(status.error || null)

        if (!status.is_rendering) {
          if (status.error) {
            setRenderStage(status.stage || "Render failed")
          } else if (status.download_url) {
            const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || ""
            const relativeUrl = String(status.download_url)
            const downloadUrl = /^https?:\/\//i.test(relativeUrl)
              ? relativeUrl
              : `${apiBase}${relativeUrl.startsWith("/") ? "" : "/"}${relativeUrl}`

            setDownloadUrl(downloadUrl)
            setRenderStage(status.stage || "Render complete!")
            setRenderProgress(100)

            if (status.output_filename) {
              setOutputFilename(status.output_filename)
            }
          } else {
            setRenderStage(status.stage || "Render stopped")
            setRenderError("The render stopped before producing an output.")
          }

          setLoading(false)
          setRenderSubmitted(false)
        }
      } catch (error) {
        if (!stopped) {
          console.error("Failed to fetch render status:", error)
        }
      }
    }

    const interval = setInterval(() => {
      void pollStatus()
    }, 750)
    void pollStatus()

    return () => {
      stopped = true
      clearInterval(interval)
    }
  }, [renderSubmitted, renderJobId])

  return (
    <EditorShell
      youtubeUploading={youtubeUploading}
      renderStage={renderStage}
      setRenderStage={setRenderStage}
      renderProgress={renderProgress}
      setRenderProgress={setRenderProgress}
      renderError={renderError}
      setRenderError={setRenderError}
      autoSync={autoSync}
      setAutoSync={setAutoSync}
      levelName={levelName}
      setLevelName={setLevelName}
      runTime={runTime}
      setRunTime={setRunTime}
      foamPlayer={foamPlayer}
      setFoamPlayer={setFoamPlayer}
      lunaPlayer={lunaPlayer}
      setLunaPlayer={setLunaPlayer}
      loading={loading}
      setLoading={setLoading}
      setRenderSubmitted={setRenderSubmitted}
      setRenderJobId={setRenderJobId}
      downloadUrl={downloadUrl}
      setDownloadUrl={setDownloadUrl}
      youtubeUrl={youtubeUrl}
      setYoutubeUrl={setYoutubeUrl}
      outputFilename={outputFilename}
      setOutputFilename={setOutputFilename}
      generatedTitle={downloadBaseName}
      onGenerateYoutube={handleYoutubeUpload}
    />
  )
}
