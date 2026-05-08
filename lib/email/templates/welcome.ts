import { baseTemplate, ctaButton, heading, para, divider, infoBox } from './base'

interface WelcomeEmailProps {
  name: string
  appUrl: string
}

export function welcomeEmail({ name, appUrl }: WelcomeEmailProps): string {
  const firstName = name.split(' ')[0]

  const content = `
    ${heading(`Hei ${firstName}, selamat bergabung! 🎉`)}
    ${para('Akun kamu di <strong style="color:#F8FAFC;">cuandaringonten</strong> sudah aktif. Sekarang kamu bisa mulai bikin CCGD — Content Creator Guideline Document yang dipersonalisasi khusus untuk niche dan platform kamu.')}
    ${divider}

    <p style="margin:0;font-size:13px;font-weight:600;color:#F8FAFC;">Yang bisa kamu lakukan:</p>
    ${infoBox(`
      <div style="margin-bottom:8px;">⚡ <strong style="color:#F8FAFC;">Buat CCGD</strong> — panduan konten AI yang lengkap dan spesifik</div>
      <div style="margin-bottom:8px;">🎬 <strong style="color:#F8FAFC;">Generate Script</strong> — script video siap produksi per topik</div>
      <div style="margin-bottom:8px;">✏️ <strong style="color:#F8FAFC;">Revisi Chat</strong> — perbaiki CCGD dengan chat interaktif</div>
      <div>💰 <strong style="color:#F8FAFC;">Partner Program</strong> — dapat cashback dari video yang kamu buat</div>
    `)}

    <div style="text-align:center;">
      ${ctaButton('Mulai Buat CCGD →', `${appUrl}/pricing`)}
    </div>

    ${divider}
    ${para('Ada pertanyaan? Balas email ini — kami dengan senang hati membantu.')}
  `

  return baseTemplate(content)
}
