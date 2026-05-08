import { baseTemplate, ctaButton, heading, para, divider, infoBox } from './base'

interface CCGDGeneratedEmailProps {
  name: string
  ccgdTitle: string
  ccgdId: string
  appUrl: string
}

export function ccgdGeneratedEmail({ name, ccgdTitle, ccgdId, appUrl }: CCGDGeneratedEmailProps): string {
  const firstName = name.split(' ')[0]
  const ccgdUrl = `${appUrl}/ccgd/${ccgdId}`

  const content = `
    ${heading(`CCGD kamu siap, ${firstName}! 🚀`)}
    ${para('Dokumen panduan konten kamu sudah selesai dibuat. Klik tombol di bawah untuk membacanya, mendownload, atau mulai revisi.')}
    ${divider}

    ${infoBox(`
      <div style="margin-bottom:4px;font-size:12px;color:#64748B;">CCGD</div>
      <div style="font-size:15px;font-weight:600;color:#F8FAFC;">${ccgdTitle}</div>
    `)}

    <div style="text-align:center;">
      ${ctaButton('Buka CCGD →', ccgdUrl)}
    </div>

    ${divider}

    <p style="margin:0;font-size:13px;font-weight:600;color:#F8FAFC;">Langkah selanjutnya:</p>
    ${infoBox(`
      <div style="margin-bottom:8px;">📖 Baca setiap bagian CCGD dengan seksama</div>
      <div style="margin-bottom:8px;">✏️ Gunakan Revisi Chat jika ada yang ingin disesuaikan</div>
      <div style="margin-bottom:8px;">🎬 Generate Script untuk topik video pertamamu</div>
      <div>📲 Upload ke platform dan submit ke <strong style="color:#F97316;">Partner Program</strong> untuk dapat cashback</div>
    `)}
  `

  return baseTemplate(content)
}
