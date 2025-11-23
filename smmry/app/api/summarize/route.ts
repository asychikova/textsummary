export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { raw_text, web_url } = await req.json();

    if (!raw_text && !web_url) {
      return Response.json(
        { error: "Provide raw_text or web_url" },
        { status: 400 }
      );
    }

    let textToSummarize = raw_text as string;

    if (web_url) {
      const page = await fetch(web_url);
      if (!page.ok) {
        return Response.json(
          { error: "Failed to fetch URL" },
          { status: 400 }
        );
      }

      const html = await page.text();
      textToSummarize = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    const HF_API_KEY = process.env.HF_API_KEY;
    if (!HF_API_KEY) {
      return Response.json(
        { error: "Missing HF_API_KEY" },
        { status: 500 }
      );
    }

    const res = await fetch(
      "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: textToSummarize.slice(0, 3500),
          parameters: {
            max_length: 180,
            min_length: 60,
            do_sample: false,
          },
        }),
      }
    );

    const raw = await res.text();

    if (!res.ok) {
      return Response.json(
        { error: `HF API error (${res.status}): ${raw}` },
        { status: res.status }
      );
    }

    const data = JSON.parse(raw);
    const summary = data?.summary_text || data?.[0]?.summary_text;

    return Response.json({
      summary: summary || "No summary returned.",
      provider: "huggingface",
    });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
