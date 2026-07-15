// WhatsApp de atendimento — (27) 99579-3212, formato internacional sem símbolos.
export const WHATSAPP_NUMBER = '5527995793212'

export const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID

export const BUSINESS = {
  name: 'CFC Emanuel',
  slogan: 'A melhor Auto Escola de Vitória — ES',
  motto: 'Deus Conosco',
  address: 'Av. Pres. Florentino Ávidos, 433 — Centro, Vitória-ES',
  city: 'vitoria',
  state: 'es',
}

// Linha de escassez exibida no card. Mantenha coerente com a realidade das
// turmas — se a turma não estiver fechando, troque o texto aqui.
export const SCARCITY = '⚠️ Turma fechando — últimas vagas para a próxima turma'

// Monta o link do WhatsApp já com a mensagem preenchida, para o atendente
// receber nome, categoria e prazo sem precisar perguntar de novo.
export function buildWhatsAppLink({ name, categoryLabel, timelineLabel }) {
  const message = [
    `Olá! Me chamo ${name.trim()}.`,
    `Quero tirar minha primeira habilitação: ${categoryLabel}.`,
    `Pretendo começar: ${timelineLabel}.`,
    'Vim pelo site 🚗',
  ].join('\n')

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
