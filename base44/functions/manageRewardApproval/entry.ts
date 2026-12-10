// Keep the legacy entry point fail-closed. Only the scoped family settlement API may decide a request.
export default function () {
  return Response.json({ success: false, error: "Buka Kelulusan Ganjaran dalam Portal Ibu Bapa." }, { status: 410 });
}
