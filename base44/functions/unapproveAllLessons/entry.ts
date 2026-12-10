// Retire the unscoped legacy bulk action rather than restoring mass draft changes.
Deno.serve(() => Response.json({
  success: false, error: "Gunakan semakan bagi versi nota yang dipilih dalam Admin Studio.",
}, { status: 410 }));
