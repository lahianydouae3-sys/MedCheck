// Données de MedCheck : symptômes et affections courantes (informations éducatives uniquement).
const STORAGE_KEY = "medcheckSymptoms";

const SYMPTOMS = [
  { id: "headache", name: "Headache", info: "Often linked to stress, dehydration, lack of sleep or eye strain." },
  { id: "fever", name: "Fever", info: "A body temperature above 38 °C, usually a sign the body is fighting an infection." },
  { id: "cough", name: "Cough", info: "A reflex that clears the airways. Dry or productive, it is common with colds and flu." },
  { id: "fatigue", name: "Fatigue", info: "Persistent tiredness that rest does not fully relieve." },
  { id: "sore-throat", name: "Sore throat", info: "Pain or scratchiness when swallowing, often caused by a viral infection." },
  { id: "nausea", name: "Nausea", info: "Feeling the urge to vomit. Can come from digestion, infection or migraines." },
  { id: "runny-nose", name: "Runny nose", info: "Excess nasal mucus, common with colds and allergies." },
  { id: "muscle-pain", name: "Muscle pain", info: "Aches in the muscles, often with flu or after intense physical effort." },
  { id: "stomach-pain", name: "Stomach pain", info: "Discomfort in the abdomen, from indigestion to infections." },
  { id: "dizziness", name: "Dizziness", info: "A feeling of light-headedness or unsteadiness." },
  { id: "shortness-of-breath", name: "Shortness of breath", info: "Difficulty breathing can be serious.", urgent: true },
  { id: "chest-pain", name: "Chest pain", info: "Pain or pressure in the chest can be serious.", urgent: true }
];

const CONDITIONS = [
  { name: "Common cold", symptoms: ["runny-nose", "sore-throat", "cough", "fatigue", "headache"],
    advice: "Rest, drink plenty of fluids and allow a few days for recovery." },
  { name: "Influenza (flu)", symptoms: ["fever", "muscle-pain", "fatigue", "cough", "headache", "sore-throat"],
    advice: "Rest and hydrate. See a doctor if symptoms are severe or last more than a few days." },
  { name: "Gastroenteritis", symptoms: ["nausea", "stomach-pain", "fever", "fatigue", "dizziness"],
    advice: "Drink small, frequent sips of fluids to avoid dehydration and eat light foods." },
  { name: "Migraine", symptoms: ["headache", "nausea", "dizziness", "fatigue"],
    advice: "Rest in a quiet, dark room. Talk to a doctor if migraines are frequent." },
  { name: "Seasonal allergies", symptoms: ["runny-nose", "cough", "sore-throat", "fatigue"],
    advice: "Avoid known triggers and ask a pharmacist about suitable options." }
];
