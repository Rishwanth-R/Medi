const HEALTH_TIPS = [
  "Stay active! A simple 15-minute walk after lunch can improve your digestion and help control blood sugar levels.",
  "Check your blood pressure at the same time every day to get the most accurate tracking trend.",
  "Metformin should generally be taken after meals to minimize stomach sensitivity or digestive irritation.",
  "Remember to stay hydrated. Drinking 8-10 glasses of water daily keeps your organs functioning optimally.",
  "If you ever feel dizzy, sit down immediately, drink water, and check your blood pressure if a monitor is available.",
  "Consistency is key. Taking your blood pressure medication at the exact same hour every day makes it much more effective.",
  "A good night's sleep of 7-8 hours is just as important for your heart health as a low-sodium diet."
];

const PREDEFINED_RESPONSES = [
  {
    keywords: ['metformin', 'sugar medicine', 'diabetes'],
    response: "Metformin is used to control blood sugar levels in people with type 2 diabetes. It works by helping your body respond better to the insulin it produces. **Tip:** Take Metformin with meals to reduce stomach upset. Always avoid excessive alcohol consumption while taking it, as this increases the risk of lactic acidosis."
  },
  {
    keywords: ['bp', 'blood pressure', 'hypertension', 'amlodipine'],
    response: "Maintaining a blood pressure below 130/80 mmHg is generally the target for adults with hypertension. Amlodipine is a calcium channel blocker that relaxes blood vessels to improve blood flow. **Key warning:** Avoid eating grapefruit or drinking grapefruit juice while taking Amlodipine, as it can increase the drug concentration in your body."
  },
  {
    keywords: ['cholesterol', 'atorvastatin', 'lipid'],
    response: "Atorvastatin helps lower 'bad' LDL cholesterol and triglycerides while raising 'good' HDL cholesterol. It is best taken in the evening because the liver synthesizes most cholesterol overnight. **Common side effects** include mild muscle aches; if these become severe, notify your doctor immediately."
  },
  {
    keywords: ['emergency', 'chest pain', 'breathing', 'severe'],
    response: "⚠️ **WARNING:** If you are experiencing chest pain, severe shortness of breath, sudden numbness, or difficulty speaking, please tap the RED **Emergency Button** at the bottom of your screen immediately to contact your doctor or family contacts, or dial 102/112 for ambulance services."
  },
  {
    keywords: ['diet', 'food', 'eat', 'salt'],
    response: "For optimal health, try the DASH diet (Dietary Approaches to Stop Hypertension). Reduce your sodium intake to less than 2,000 mg (about 1 teaspoon of salt) per day. Focus on leafy greens, whole grains, lean proteins, and berries which are rich in antioxidants."
  },
  {
    keywords: ['headache', 'dizzy', 'fever'],
    response: "A mild headache can be caused by dehydration, stress, or a lack of sleep. However, if it's accompanied by dizziness, blurred vision, or a sudden spike in blood pressure, you should rest and measure your vitals. If symptoms persist or worsen, please consult Dr. Arjun Patel or your primary doctor."
  }
];

export const generateHealthTip = () => {
  const index = Math.floor(Math.random() * HEALTH_TIPS.length);
  return HEALTH_TIPS[index];
};

export const simulateAIResponse = async (message, onChunk) => {
  const query = message.toLowerCase();
  let selectedResponse = "I am your MediCare AI companion. I can help answer questions about your medications (like Metformin, Amlodipine, Atorvastatin), interpret lab results, or provide healthy lifestyle tips.\n\n*Please note: I am not a replacement for a doctor. In case of emergency, contact local medical services immediately.*";

  for (const item of PREDEFINED_RESPONSES) {
    if (item.keywords.some(keyword => query.includes(keyword))) {
      selectedResponse = item.response;
      break;
    }
  }

  // Split response by words to simulate streaming
  const words = selectedResponse.split(' ');
  let currentText = '';

  for (let i = 0; i < words.length; i++) {
    currentText += (i === 0 ? '' : ' ') + words[i];
    onChunk(currentText);
    // Control typing speed: slightly faster for longer answers, around 30-50ms per word
    await new Promise(resolve => setTimeout(resolve, 35 + Math.random() * 25));
  }
};
