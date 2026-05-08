import { baseTemplate, ctaButton, heading, para, divider, infoBox } from './base'

interface PaymentSuccessEmailProps {
  name: string
  plan: string
  amount: number
  appUrl: string
}

const PLAN_LABELS: Record<string, string> = {
  coba_dulu: 'Coba Dulu',
  creator: 'Creator',
  pro: 'Pro',
  addon_script: 'Add-on Script',
}

const PLAN_QUOTAS: Record<string, string> = {
  coba_dulu: '2 CCGD · 5 Script · 5 Revisi',
  creator: '5 CCGD · 10 Script · 100 Revisi',
  pro: 'CCGD Unlimited · Script Unlimited · Revisi Unlimited',
  addon_script: '+20 Script ke paket aktif kamu',
}

export function paymentSuccessEmail({ name, plan, amount, appUrl }: PaymentSuccessEmailProps): string {
  const firstName = name.split(' ')[0]
  const planLabel = PLAN_LABELS[plan] ?? plan
  const quota = PLAN_QUOTAS[plan] ?? ''

  const content = `
    ${heading(`Pembayaran berhasil, ${firstName}! ✅`)}
    ${para(`Paket <strong style="color:#F8FAFC;">${planLabel}</strong> kamu sudah aktif. Selamat menikmati semua fitur cuandaringonten!`)}
    ${divider}

    ${infoBox(`
      <div style="margin-bottom:6px;"><span style="color:#94A3B8;">Paket:</span> <strong style="color:#F8FAFC;">${planLabel}</strong></div>
      <div style="margin-bottom:6px;"><span style="color:#94A3B8;">Nominal:</span> <strong style="color:#F8FAFC;">Rp ${amount.toLocaleString('id-ID')}</strong></div>
      ${quota ? `<div><span style="color:#94A3B8;">Kuota:</span> <strong style="color:#F8FAFC;">${quota}</strong></div>` : ''}
    `)}

    <div style="text-align:center;">
      ${ctaButton('Mulai Buat CCGD →', `${appUrl}/generate`)}
    </div>

    ${divider}
    ${para('Simpan email ini sebagai bukti pembayaran. Terima kasih sudah percaya pada cuandaringonten!')}
  `

  return baseTemplate(content)
}
