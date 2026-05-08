'use client'

import { useEffect } from 'react'

export default function LandingAnimations() {
  useEffect(() => {
    // Scroll-reveal: Intersection Observer
    ;(function () {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const targets = document.querySelectorAll<HTMLElement>('.reveal')
      if (reduce) {
        targets.forEach((t) => t.classList.add('is-in'))
        return
      }
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('is-in')
              io.unobserve(e.target)
            }
          })
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
      )
      targets.forEach((t) => io.observe(t))
    })()

    // Two-act animation: ACT 1 form fill → ACT 2 generate
    ;(function () {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const sleep = (ms: number) =>
        new Promise<void>((r) => setTimeout(r, reduce ? Math.min(ms, 50) : ms))

      const route = document.getElementById('route')
      const formStep = document.getElementById('formStep')
      const fCat = document.getElementById('f-cat')
      const fCatVal = fCat?.querySelector<HTMLElement>('.f-cat-val')
      const fCatMenu = document.getElementById('f-cat-menu')
      const fSubVal = document.getElementById('f-sub-val')
      const fSubPh = document.getElementById('f-sub-ph')
      const fSubCaret = document.getElementById('f-sub-caret')
      const chips = document.querySelectorAll<HTMLElement>('#f-plat .chip')
      const fTimeVal = document.querySelector<HTMLElement>('#f-time .f-time-val')
      const fGoalVal = document.querySelector<HTMLElement>('#f-goal .f-goal-val')
      const fSubmit = document.getElementById('f-submit')
      const fSubmitLbl = document.getElementById('f-submit-label')

      const actForm = document.getElementById('act-form')
      const actGen = document.getElementById('act-gen')
      const genTitle = document.getElementById('genTitle')
      const genSub = document.getElementById('genSub')
      const genList = document.getElementById('genList')
      const genDone = document.getElementById('genDone')
      const progressBar = document.getElementById('progressBar')
      const progressLbl = document.getElementById('progressLabel')
      const quotaLabel = document.getElementById('quotaLabel')
      const chip2 = document.getElementById('chip2')

      if (!route || !formStep || !fCat || !fCatVal || !fCatMenu || !fSubVal || !fSubPh ||
          !fSubCaret || !fTimeVal || !fGoalVal || !fSubmit || !fSubmitLbl || !actForm ||
          !actGen || !genTitle || !genSub || !genList || !genDone || !progressBar ||
          !progressLbl || !quotaLabel || !chip2) return

      async function typeInto(el: HTMLElement, text: string, speed = 1) {
        if (reduce) { el.textContent = text; return }
        for (let i = 0; i < text.length; i++) {
          el.textContent += text[i]
          let d = (12 + Math.random() * 22) / speed
          if (text[i] === ' ') d = 8 / speed
          if (',.;:'.includes(text[i])) d = 90 / speed
          await sleep(d)
        }
      }

      async function fillForm() {
        formStep!.textContent = '1'
        await sleep(500)
        fCat!.classList.add('ring-blue/40')
        fCatMenu!.classList.remove('hidden')
        await sleep(700)
        const hl = fCatMenu!.querySelector<HTMLElement>('[data-hl]')
        if (hl) hl.classList.add('bg-blue/25')
        await sleep(280)
        fCatMenu!.classList.add('hidden')
        fCat!.classList.remove('ring-blue/40')
        fCatVal!.textContent = 'Personal Finance'
        fCatVal!.classList.remove('text-slate-400')
        fCatVal!.classList.add('text-slate-100')

        formStep!.textContent = '2'
        await sleep(380)
        fSubPh!.classList.add('hidden')
        fSubCaret!.classList.remove('hidden')
        await typeInto(fSubVal!, 'investasi reksadana untuk pemula')
        await sleep(220)
        fSubCaret!.classList.add('hidden')

        formStep!.textContent = '3'
        await sleep(300)
        const picks = ['tiktok', 'ig', 'ytl']
        for (const p of picks) {
          const c = document.querySelector<HTMLElement>(`#f-plat .chip[data-p="${p}"]`)
          if (!c) continue
          c.classList.remove('bg-white/[0.03]', 'ring-white/[0.08]', 'text-slate-300')
          c.classList.add('bg-blue/15', 'ring-blue/50', 'text-blue-soft')
          c.animate(
            [{ transform: 'scale(0.92)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
            { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1.4)' }
          )
          c.innerHTML = '<span class="mr-1 font-mono text-[11px]">✓</span>' + c.textContent
          await sleep(260)
        }

        formStep!.textContent = '4'
        await sleep(360)
        fTimeVal!.textContent = '1–2 jam'
        fTimeVal!.parentElement?.classList.add('ring-blue/30')
        fTimeVal!.parentElement?.classList.remove('text-slate-400')
        fTimeVal!.parentElement?.classList.add('text-slate-100')
        await sleep(360)
        fGoalVal!.textContent = 'AdSense + Affiliate'
        fGoalVal!.parentElement?.classList.remove('text-slate-400')
        fGoalVal!.parentElement?.classList.add('text-slate-100')
        await sleep(420)

        fSubmit!.classList.remove('bg-orange/20', 'text-orange/60', 'ring-orange/30', 'cursor-not-allowed')
        fSubmit!.classList.add('bg-orange', 'text-white', 'ring-orange/60', 'hover:bg-orange-hov', 'cursor-pointer', 'btn-primary')
        fSubmitLbl!.textContent = 'Generate CCGD'
        await sleep(500)

        fSubmit!.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(0.97)' }, { transform: 'scale(1)' }],
          { duration: 180, easing: 'ease-out' }
        )
        await sleep(260)
      }

      const SECTIONS = [
        { label: 'Niche Blueprint', sub: 'menentukan niche & angle unik' },
        { label: 'Channel Identity', sub: 'nama, tone, persona audiens' },
        { label: '30-Day Action Plan', sub: 'breakdown per minggu' },
        { label: 'Tools Stack', sub: 'edit · thumbnail · analytics' },
        { label: 'Monetization Roadmap', sub: '3 milestone IDR' },
        { label: 'Content Tracker', sub: 'template Google Sheets' },
        { label: 'Production Script', sub: 'hook → konteks → climax → CTA' },
      ]

      function makeRow(sec: { label: string; sub: string }) {
        const row = document.createElement('div')
        row.className = 'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 ring-1 ring-white/[0.04] bg-white/[0.015]'
        row.innerHTML = `
          <span class="status w-4 h-4 grid place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
            <span class="dot w-1.5 h-1.5 rounded-full bg-faint"></span>
          </span>
          <span class="flex-1 min-w-0">
            <span class="text-slate-200 font-semibold">${sec.label}</span>
            <span class="text-faint"> — ${sec.sub}</span>
          </span>
          <span class="state font-mono text-[10.5px] text-faint shrink-0">queued</span>`
        return row
      }

      async function generate() {
        actForm!.classList.add('opacity-0', '-translate-y-3', 'pointer-events-none')
        await sleep(160)
        actGen!.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none')
        route!.textContent = 'ccgd/generate'
        chip2!.classList.remove('opacity-0')

        genList!.innerHTML = ''
        const rows = SECTIONS.map((s) => { const r = makeRow(s); genList!.appendChild(r); return r })

        genTitle!.textContent = 'CCGD sedang disiapkan…'
        genSub!.textContent = 'menganalisa profil kamu…'
        progressBar!.style.width = '0%'
        progressLbl!.textContent = '0/7'
        await sleep(700)
        genSub!.textContent = 'streaming hasil · id-ID'

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i]
          const status = row.querySelector<HTMLElement>('.status')
          const dot = row.querySelector<HTMLElement>('.dot')
          const state = row.querySelector<HTMLElement>('.state')
          if (!status || !dot || !state) continue

          status.classList.remove('bg-white/[0.06]', 'ring-white/10')
          status.classList.add('bg-blue/15', 'ring-blue/40')
          dot.classList.remove('bg-faint')
          dot.classList.add('bg-blue-soft', 'animate-pulse')
          state.textContent = 'streaming'
          state.classList.remove('text-faint')
          state.classList.add('text-blue-soft')

          const ms = 700 + Math.random() * 600
          await sleep(ms)

          status.classList.remove('bg-blue/15', 'ring-blue/40')
          status.classList.add('bg-emerald-500/15', 'ring-emerald-500/40')
          dot.classList.remove('bg-blue-soft', 'animate-pulse')
          status.innerHTML = '<span class="font-mono text-[10px] text-emerald-300">✓</span>'
          state.classList.remove('text-blue-soft')
          state.classList.add('text-emerald-300/80')
          state.textContent = 'done'

          const pct = Math.round(((i + 1) / rows.length) * 100)
          progressBar!.style.width = pct + '%'
          progressLbl!.textContent = `${i + 1}/7`
        }

        genTitle!.textContent = 'CCGD selesai dibuat'
        genSub!.textContent = 'siap di-download sebagai .md'
        const sp = document.getElementById('genSpin')
        if (sp) {
          sp.classList.remove('spin')
          sp.innerHTML = '<path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
          sp.classList.add('text-emerald-300')
        }
        genDone!.classList.remove('hidden')
        genDone!.classList.add('flex')
        quotaLabel!.textContent = '2 generate tersisa'

        await sleep(reduce ? 9999999 : 3800)
      }

      function resetAll() {
        formStep!.textContent = '1'
        fCatVal!.textContent = 'Pilih kategori…'
        fCatVal!.classList.add('text-slate-400')
        fCatVal!.classList.remove('text-slate-100')
        const hl = fCatMenu!.querySelector<HTMLElement>('[data-hl]')
        if (hl) hl.classList.remove('bg-blue/25')
        fSubVal!.textContent = ''
        fSubPh!.classList.remove('hidden')
        fSubCaret!.classList.add('hidden')
        chips.forEach((c) => {
          const p = c.dataset['p']
          const label = p === 'tiktok' ? 'TikTok' : p === 'ig' ? 'Instagram Reels' : p === 'yt' ? 'YouTube Shorts' : 'YouTube Long'
          c.textContent = label
          c.classList.remove('bg-blue/15', 'ring-blue/50', 'text-blue-soft')
          c.classList.add('bg-white/[0.03]', 'ring-white/[0.08]', 'text-slate-300')
        })
        fTimeVal!.textContent = '—'
        fTimeVal!.parentElement?.classList.remove('text-slate-100', 'ring-blue/30')
        fTimeVal!.parentElement?.classList.add('text-slate-400')
        fGoalVal!.textContent = '—'
        fGoalVal!.parentElement?.classList.remove('text-slate-100')
        fGoalVal!.parentElement?.classList.add('text-slate-400')
        fSubmit!.classList.remove('bg-orange', 'text-white', 'ring-orange/60', 'hover:bg-orange-hov', 'cursor-pointer', 'btn-primary')
        fSubmit!.classList.add('bg-orange/20', 'text-orange/60', 'ring-orange/30', 'cursor-not-allowed')
        fSubmitLbl!.textContent = 'Lengkapi form dulu…'

        actGen!.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none')
        actForm!.classList.remove('opacity-0', '-translate-y-3', 'pointer-events-none')
        route!.textContent = 'generate'
        genList!.innerHTML = ''
        genDone!.classList.add('hidden')
        genDone!.classList.remove('flex')
        progressBar!.style.width = '0%'
        progressLbl!.textContent = '0/7'
        const sp = document.getElementById('genSpin')
        if (sp) {
          sp.classList.add('spin')
          sp.classList.remove('text-emerald-300')
          sp.innerHTML = '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"></circle><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path>'
        }
        quotaLabel!.textContent = '3 generate tersisa'
        chip2!.classList.add('opacity-0')
      }

      async function loop() {
        while (true) {
          resetAll()
          await sleep(600)
          await fillForm()
          await generate()
        }
      }
      loop()
    })()
  }, [])

  return null
}
