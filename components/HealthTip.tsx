const TIPS = [
  "A short daily walk is good for your heart, mind and mood.",
  "Wash your hands with soap before eating and after using the toilet.",
  "Fill half your plate with vegetables and fruit.",
  "Sleep is when your body repairs itself. Aim for 7 to 8 hours.",
  "Sip water through the day, not only when you feel thirsty.",
  "Go easy on salt and sugar. Your heart and kidneys will thank you.",
  "Brush twice a day and change your toothbrush every three months.",
  "Antibiotics fight bacteria, not colds or flu. Take them only when a doctor prescribes them.",
  "Never stop your regular medicines without asking your doctor.",
  "Check your blood pressure regularly, even when you feel well.",
  "Ten slow, deep breaths can calm a racing mind.",
  "Small steps every day beat big plans you never start.",
  "Stand up and stretch for a minute after every hour of sitting.",
  "Early advice often means simpler treatment.",
  "Eat slowly. Your body needs time to tell you it is full.",
  "Choose water, buttermilk or lemon water over sugary drinks.",
  "Morning sunlight helps you sleep better at night.",
  "It is never too late to quit tobacco. Your body starts healing within days.",
  "Rest is part of recovery, not a waste of time.",
  "Check the expiry date before taking any medicine.",
  "Talk to someone you trust when you feel low. Asking for help is a strength.",
  "Clean between your teeth daily to keep your gums healthy.",
  "Wash fruits and vegetables well before eating them.",
  "Keep a list of your medicines and show it at every doctor visit.",
  "Cover your mouth when you cough or sneeze.",
  "Laughing with friends and family helps ease stress.",
  "Pain that keeps coming back deserves a check-up, not another tablet.",
  "Take the stairs when you can. Every bit of movement counts.",
  "Keep screens at eye level to ease neck and back strain.",
  "Look after your health today, before it has to ask for attention.",
];

export default function HealthTip() {
  const day = Math.floor((Date.now() + 5.5 * 3600 * 1000) / 86400000);
  const tip = TIPS[day % TIPS.length];
  return (
    <section
      aria-label="Health tip of the day"
      style={{ background: "#eaf7f5", padding: "20px 20px", textAlign: "center" }}
    >
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "#087f80" }}>
        HEALTH TIP OF THE DAY
      </div>
      <p style={{ margin: "8px auto 4px", maxWidth: 720, fontSize: 18, color: "#123b42" }}>💚 {tip}</p>
      <div style={{ fontSize: 12, color: "#6a868b" }}>General information, not medical advice.</div>
    </section>
  );
}
