// Debug route to test if AI Gateway works at all
import { generateText } from "ai"

export async function GET() {
  try {
    console.log("[v0] debug-chat: starting generateText")
    const result = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: "Say hello in one sentence.",
    })
    console.log("[v0] debug-chat: got result", result.text)
    return Response.json({ success: true, text: result.text })
  } catch (error) {
    console.error("[v0] debug-chat error:", error)
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
  }
}
