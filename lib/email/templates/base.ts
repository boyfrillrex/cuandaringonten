/** Shared wrapper for all email templates */
export function baseTemplate(content: string): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>cuandaringonten</title>
</head>
<body style="margin:0;padding:0;background:#0F172A;font-family:'Inter',Helvetica,Arial,sans-serif;color:#CBD5E1;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0F172A;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:560px;" cellpadding="0" cellspacing="0">

          <!-- Header / Logo -->
          <tr>
            <td style="padding-bottom:24px;text-align:center;">
              <span style="font-family:monospace;font-size:22px;font-weight:700;letter-spacing:-0.5px;">
                <span style="color:#F8FAFC;">cuandari</span><span style="color:#F97316;">ngonten</span>
              </span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#1E293B;border:1px solid rgba(255,255,255,0.07);border-radius:16px;padding:32px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:24px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#475569;">
                &copy; 2025 cuandaringonten &middot;
                <a href="https://cuandaringonten.com/privasi" style="color:#475569;">Privasi</a>
              </p>
              <p style="margin:8px 0 0;font-size:11px;color:#334155;">
                Kamu menerima email ini karena terdaftar di cuandaringonten.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

/** Primary CTA button */
export function ctaButton(text: string, href: string): string {
  return `<a href="${href}" style="display:inline-block;margin-top:24px;padding:12px 28px;background:#3B82F6;color:#fff;font-size:14px;font-weight:600;text-decoration:none;border-radius:10px;">${text}</a>`
}

/** Section heading */
export function heading(text: string): string {
  return `<h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#F8FAFC;line-height:1.3;">${text}</h1>`
}

/** Body text */
export function para(text: string): string {
  return `<p style="margin:12px 0 0;font-size:14px;line-height:1.7;color:#94A3B8;">${text}</p>`
}

/** Divider */
export const divider = `<hr style="margin:24px 0;border:none;border-top:1px solid rgba(255,255,255,0.06);" />`

/** Info box (highlight panel) */
export function infoBox(content: string): string {
  return `<div style="margin-top:20px;background:#0F172A;border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:16px 20px;font-size:13px;color:#94A3B8;line-height:1.6;">${content}</div>`
}
