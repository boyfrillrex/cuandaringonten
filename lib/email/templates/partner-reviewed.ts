import { baseTemplate, ctaButton, heading, para, divider, infoBox } from './base'

interface PartnerReviewedEmailProps {
  name: string
  videoUrl: string
  status: 'approved' | 'rejected'
  reason?: string
  cashbackAmount?: number
  appUrl: string
}

export function partnerReviewedEmail({
  name,
  videoUrl,
  status,
  reason,
  cashbackAmount,
  appUrl,
}: PartnerReviewedEmailProps): string {
  const firstName = name.split(' ')[0]
  const isApproved = status === 'approved'

  const content = isApproved
    ? `
      ${heading(`Video kamu disetujui, ${firstName}! 🎉`)}
      ${para('Selamat! Tim admin sudah mereview video kamu dan menyetujuinya. Cashback langsung masuk ke saldo credit akun kamu.')}
      ${divider}

      ${infoBox(`
        <div style="margin-bottom:6px;"><span style="color:#94A3B8;">Status:</span> <strong style="color:#4ADE80;">✓ Disetujui</strong></div>
        ${cashbackAmount ? `<div style="margin-bottom:6px;"><span style="color:#94A3B8;">Cashback:</span> <strong style="color:#F97316;font-size:16px;">Rp ${cashbackAmount.toLocaleString('id-ID')}</strong></div>` : ''}
        <div style="word-break:break-all;"><span style="color:#94A3B8;">Video:</span> <a href="${videoUrl}" style="color:#60A5FA;">${videoUrl}</a></div>
      `)}

      ${para('Kamu bisa terus submit video lain untuk mendapatkan lebih banyak cashback!')}

      <div style="text-align:center;">
        ${ctaButton('Lihat Saldo & Submit Lagi →', `${appUrl}/partner`)}
      </div>

      ${divider}
      ${para('Saldo credit bisa digunakan untuk perpanjang paket di bulan berikutnya (fitur segera hadir).')}
    `
    : `
      ${heading(`Update submission kamu, ${firstName}`)}
      ${para('Terima kasih sudah berpartisipasi di Partner Program. Sayangnya, video ini belum bisa disetujui saat ini.')}
      ${divider}

      ${infoBox(`
        <div style="margin-bottom:6px;"><span style="color:#94A3B8;">Status:</span> <strong style="color:#F87171;">✗ Tidak disetujui</strong></div>
        ${reason ? `<div style="margin-bottom:6px;"><span style="color:#94A3B8;">Alasan:</span> <span style="color:#94A3B8;">${reason}</span></div>` : ''}
        <div style="word-break:break-all;"><span style="color:#94A3B8;">Video:</span> <a href="${videoUrl}" style="color:#60A5FA;">${videoUrl}</a></div>
      `)}

      ${para('Jangan menyerah! Kamu bisa submit video lain yang memenuhi syarat. Pastikan video dibuat berdasarkan panduan CCGD dari cuandaringonten.')}

      <div style="text-align:center;">
        ${ctaButton('Submit Video Lain →', `${appUrl}/partner`)}
      </div>
    `

  return baseTemplate(content)
}
