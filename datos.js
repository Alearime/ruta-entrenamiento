// Ruta entrenamiento — datos del plan (editar aquí para cambiar rutina, fases o comida)
const PLAN = {
  perfil: { nombre: "Alejandro", peso: 67, estatura: 1.70, edad: 36, experiencia: "4 años" },
  inicioPorDefecto: "2026-12-07", // lunes de la semana 1 (se puede cambiar en la app)
  semanasTotales: 20,
  meta: "Abdomen marcado y torso más definido en 20 semanas · llegada estimada 64–65 kg",

  fases: [
    { id: 1, nombre: "Recomposición", semanas: [1, 8], meta: "Subir fuerza y volumen en torso sin ganar grasa",
      kcal: "2.400–2.500", proteina: "135–150 g", grasas: "60–65 g", carbos: "300–330 g", peso: "Estable en 66–67 kg",
      running: "1–2 salidas suaves", natacion: "1 sesión suave" },
    { id: 2, nombre: "Definición", semanas: [9, 19], meta: "Bajar a 9–10 % de grasa sin perder fuerza",
      kcal: "1.950–2.050", proteina: "140–150 g", grasas: "45–55 g", carbos: "220–250 g", peso: "De 67 a 64–65 kg (0,25–0,35 kg/semana)",
      running: "2–3 salidas, una con series", natacion: "1–2 sesiones" },
    { id: 3, nombre: "Ajuste final", semanas: [20, 20], meta: "Verse lo mejor posible",
      kcal: "Mantenimiento", proteina: "140–150 g", grasas: "55–65 g", carbos: "Según energía", peso: "Estable",
      running: "Suave", natacion: "Suave" }
  ],

  // 0 = domingo ... 6 = sábado
  semana: {
    1: { titulo: "Empuje", sub: "Pecho, hombro, tríceps", tipo: "gym", ejercicios: [
      ["Press inclinado con mancuernas", 4, "6–10"],
      ["Press de banca con barra", 3, "6–8"],
      ["Press militar", 3, "8–10"],
      ["Aperturas en polea o pec deck", 3, "12–15"],
      ["Elevaciones laterales", 4, "12–20"],
      ["Fondos o extensión de tríceps en polea", 3, "10–12"]
    ]},
    2: { titulo: "Tirón", sub: "Espalda, bíceps", tipo: "gym", ejercicios: [
      ["Dominadas (lastre o asistidas)", 4, "6–10"],
      ["Remo con barra o mancuerna", 3, "8–10"],
      ["Jalón al pecho agarre neutro", 3, "10–12"],
      ["Face pull", 3, "15"],
      ["Curl con barra", 3, "8–12"],
      ["Curl martillo", 3, "10–12"]
    ]},
    3: { titulo: "Natación", sub: "Suave, 30–40 min", tipo: "cardio", ejercicios: [] },
    4: { titulo: "Pierna + abdomen", sub: "Pierna completa y core", tipo: "gym", ejercicios: [
      ["Sentadilla", 4, "6–8"],
      ["Peso muerto rumano", 3, "8–10"],
      ["Zancadas caminando", 3, "10 por pierna"],
      ["Elevación de talones", 4, "12–15"],
      ["Elevación de piernas colgado", 3, "10–15"],
      ["Crunch en polea", 3, "12–15"]
    ]},
    5: { titulo: "Torso", sub: "Hombros y brazos", tipo: "gym", ejercicios: [
      ["Press inclinado en máquina o Smith", 3, "8–10"],
      ["Remo en máquina o polea baja", 3, "10–12"],
      ["Elevaciones laterales en polea", 4, "12–15"],
      ["Pájaros (deltoides posterior)", 3, "15"],
      ["Curl inclinado ↔ press francés", 3, "10–12"],
      ["Curl en polea ↔ extensión sobre la cabeza", 3, "12–15"],
      ["Rueda abdominal", 3, "8–12"],
      ["Plancha lateral", 3, "30–45 s por lado"]
    ]},
    6: { titulo: "Running", sub: "Suave, 40–60 min a ritmo conversacional", tipo: "cardio", ejercicios: [] },
    0: { titulo: "Descanso", sub: "Caminar y recuperar", tipo: "descanso", ejercicios: [] }
  },

  reglas: [
    ["Progresión", "Cuando completes todas las series en el tope del rango, sube 2,5–5 % el peso y vuelve al mínimo de reps."],
    ["Intensidad", "Deja 1–2 reps en reserva. La última serie de cada ejercicio puede ir al fallo técnico."],
    ["Descanso", "2–3 min en básicos, 60–90 s en aislamiento."],
    ["Descarga", "Cada 6–8 semanas, una semana con la mitad de series y el mismo peso."],
    ["Pasos", "8.000–10.000 al día en fase 1; 10.000–12.000 en fase 2."],
    ["Sueño", "7–9 horas."],
    ["Running", "No corras fuerte el día antes de pierna."]
  ],

  ajustes: [
    ["Fase 1: el peso baja más de 1 kg", "Suma 150–200 kcal al día"],
    ["Fase 1: la cintura crece", "Baja 150 kcal al día"],
    ["Fase 2: el peso no baja en 2 semanas", "Resta 150–200 kcal o suma una salida de running"],
    ["Fase 2: la fuerza cae mucho", "Sube carbohidratos alrededor del entreno y revisa el sueño"],
    ["Molestia articular más de una semana", "Cambia el ejercicio; si sigue, fisioterapeuta"]
  ]
};
