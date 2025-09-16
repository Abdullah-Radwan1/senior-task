export async function POST(req: Request) {
  const { question, fileData } = await req.json();

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.openrouter}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "qwen/qwen2.5-vl-72b-instruct:free",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Here is the well data (Excel content): ${JSON.stringify(
                fileData
              )}. short answer this question in english: ${question}`,
            },
          ],
        },
      ],
    }),
  });

  const data = await res.json();
  const description =
    data.choices?.[0]?.message?.content ?? "No description found.";

  return new Response(JSON.stringify({ description }), {
    headers: { "Content-Type": "application/json" },
  });
}
