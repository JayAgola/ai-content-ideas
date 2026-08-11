import { NextRequest, NextResponse } from "next/server";

async function fetchPageContent(url: string): Promise<string> {
  try {
    // Ensure URL has protocol
    const fullUrl = url.startsWith("http") ? url : `https://${url}`;
    const res = await fetch(fullUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ContentBot/1.0)" },
      signal: AbortSignal.timeout(8000)
    });
    const html = await res.text();
    // Strip HTML tags, get readable text
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 3000); // first 3000 chars is enough context
    return text;
  } catch {
    return "";
  }
}

export async function POST(req: NextRequest) {
  const { url } = await req.json();

  if (!url) {
    return NextResponse.json({ success: false, error: "URL is required" });
  }

  // Fetch page content
  const pageContent = await fetchPageContent(url);

  if (!pageContent || pageContent.length < 50) {
    return NextResponse.json({
      success: false,
      error: "Couldn't read that URL. Try a different page or paste your homepage."
    });
  }

  // Generate ideas with Groq
  const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      messages: [{
        role: "system",
        content: "You generate creative, specific content ideas for businesses. Always return valid JSON only."
      }, {
        role: "user",
        content: `Based on this website content, generate 5 specific content ideas:

${pageContent}

Return ONLY a JSON object with:
{
  "businessName": "detected business/brand name",
  "ideas": [
    {
      "title": "specific video/post title",
      "hook": "opening line to grab attention (max 15 words)",
      "format": "Short video / Blog post / YouTube tutorial / LinkedIn post / etc"
    }
  ]
}

Make ideas specific to THIS business — not generic advice. 5 ideas total.`
      }]
    })
  });

  const data = await groqRes.json();

  try {
    const raw = data.choices[0].message.content;
    const clean = raw.replace(/\`\`\`json|\`\`\`/g, "").trim();
    const parsed = JSON.parse(clean);
    return NextResponse.json({ success: true, ...parsed });
  } catch {
    return NextResponse.json({
      success: false,
      error: "AI couldn't analyse this page. Try your homepage URL."
    });
  }
}