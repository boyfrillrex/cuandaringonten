import { baseTemplate, ctaButton, heading, para, divider, infoBox } from './base'

interface PartnerSubmittedEmailProps {
  name: string
  videoUrl: string
  platform: string
  appUrl: string
}

const PLATFORM_LABELS: Record<string, string> = {
  tiktok: 'TikTok',
  youtube: 'YouTube',
  instagram: 'Instagram',
}

export function partnerSubmittedEmail({ name, videoUrl, platform, appUrl }: PartnerSubmittedEmailProps): string {
  const firstName = name.split(' ')[0]
  const platformLabel = PLATFORM_LABELS[platform] ?? platform

  const content = `
    ${heading(`Submission diterima, ${firstName}! 🎬`)}
    ${para('Video kamu sudah masuk ke antrian review Partner Program. Tim admin akan mereviewnnya dalam 1-3 hari kerja. Kamu akan mendapat notifikasi email ketika ada update.')}
    ${divider}

    ${infoBox(`
      <div style="margin-bottom:6px;"><span style="color:#94A3B8;">Platform:</span> <strong style="color:#F8FAFC;">${platformLabel}</strong></div>
      <div style="word-break:break-all;"><span style="color:#94A3B8;">URL Video:</span> <a href="${videoUrl}" style="color:#60A5FA;">${videoUrl}</a></div>
    `)}

    ${para('Jika video disetujui, <strong style="color:#F97316;">cashback Rp 25.000</strong> akan langsung masuk ke saldo credit akun kamu.')}

    <div style="text-align:center;">
      ${ctaButton('Lihat Status Submission →', `${appUrl}/partner`)}
    </div>

    ${divider}
    ${para('Kamu bisa submit lebih banyak video untuk mendapatkan lebih banyak cashback. Satu akun bisa submit hingga 5 video per jam.')}
  `

  return baseTemplate(content)
}
