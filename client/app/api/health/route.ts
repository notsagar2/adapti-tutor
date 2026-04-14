// Health check endpoint for the Next.js app.
export async function GET() {
  return Response.json({ status: 'ok' });
}
